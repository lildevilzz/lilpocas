<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class CheckoutController extends Controller
{

    public function store(Request $request)
    {
        $request->validate([
            'items'          => 'required|string',
            'proof'          => 'required|file|mimes:jpg,jpeg,png,webp|max:2048',
            'payment_method' => 'nullable|in:mock_transfer,qris_mock,qris',
        ]);

        $items = json_decode($request->input('items'), true);

        if (!is_array($items) || count($items) === 0) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Item checkout kosong.'
            ], 422);
        }

        $wanted = [];
        foreach ($items as $it) {
            $pid = (int) ($it['product_id'] ?? 0);
            $qty = (int) ($it['qty'] ?? 0);

            if ($pid <= 0 || $qty < 1 || $qty > 100) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Data item tidak valid.'
                ], 422);
            }

            $wanted[$pid] = ($wanted[$pid] ?? 0) + $qty;
        }

        $userId = Auth::id();
        $user   = Auth::user();
        $method = $request->input('payment_method', 'qris_mock');

        $proofPath = $request->file('proof')->store('uploads/payments', 'public');
        $proofUrl  = $proofPath;

        try {
            $result = DB::transaction(function () use ($wanted, $userId, $user, $method, $proofUrl) {

                // Kunci baris produk supaya stok tidak "balapan" antar pembeli
                $products = DB::table('products')
                    ->whereIn('product_id', array_keys($wanted))
                    ->where('is_active', true)
                    ->lockForUpdate()
                    ->get()
                    ->keyBy('product_id');

                    $consignments = DB::table('consignments')
                    ->whereIn('product_id', array_keys($wanted))
                    ->get()
                    ->keyBy('product_id');

                $subtotal = 0;

                foreach ($wanted as $pid => $qty) {
                    $p = $products->get($pid);

                    if (!$p) {
                        throw new \DomainException("Produk #{$pid} tidak tersedia.");
                    }

                    if ($p->stock < $qty) {
                        throw new \DomainException(
                            "Stok \"{$p->product_name}\" tidak cukup (sisa {$p->stock})."
                        );
                    }

                    // Harga SELALU dari database, bukan dari frontend
                    $subtotal += $p->price * $qty;
                }

                // Ongkir dihitung nanti saat barang dikirim dari gudang
                $shipping = 0;

                $orderId = DB::table('orders')->insertGetId([
                    'user_id'       => $userId,
                    'status'        => 'pending',
                    'subtotal'      => $subtotal,
                    'shipping_cost' => $shipping,
                    'total'         => $subtotal + $shipping,
                    'ship_city'     => $user->city ?: '-',
                    'ship_country'  => $user->country ?: 'ID',
                    'ship_address'  => $user->address ?: '-',
                    'created_at'    => now(),
                ], 'order_id');

                foreach ($wanted as $pid => $qty) {
                    DB::table('order_items')->insert([
                        'order_id'          => $orderId,
                        'product_id'        => $pid,
                        'qty'               => $qty,
                        'price_at_purchase' => $products[$pid]->price,
                        'fee_amount'        => $consignments->get($pid)->fee_amount ?? 0,
                        'consignment_id'    => $consignments->get($pid)->consignment_id ?? null,
                    ]); // <- trigger trg_stock_out jalan di sini
                }

                DB::table('payments')->insert([
                    'order_id'  => $orderId,
                    'amount'    => $subtotal + $shipping,
                    'method'    => $method,
                    'status'    => 'verifying',
                    'proof_url' => $proofUrl,
                ]);

                return [
                    'order_id' => $orderId,
                    'total'    => $subtotal + $shipping,
                ];
            });
        } catch (\DomainException $e) {
            Storage::disk('public')->delete($proofPath);

            return response()->json([
                'status'  => 'error',
                'message' => $e->getMessage()
            ], 422);
        } catch (\Throwable $e) {
            Storage::disk('public')->delete($proofPath);
            report($e);

            return response()->json([
                'status'  => 'error',
                'message' => 'Checkout gagal diproses.',
                // Detail error hanya dikirim di environment local (untuk debug)
                'detail'  => app()->environment('local') ? $e->getMessage() : null,
            ], 500);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Pesanan dibuat, menunggu verifikasi admin.',
            'data'    => $result
        ], 201);
    }

    /**
     * POST /api/orders/{id}/mock-verify
     * HANYA UNTUK DEMO: meniru admin memverifikasi pembayaran.
     * Update payments -> 'paid' memicu trg_payment_paid (poin, warehouse_holds, konsinyasi).
     */
    public function mockVerify($id)
    {
        if (!app()->environment('local')) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Endpoint demo hanya aktif di environment local.'
            ], 403);
        }

        $userId = Auth::id();

        try {
            $result = DB::transaction(function () use ($id, $userId) {
                $order = DB::table('orders')
                    ->where('order_id', $id)
                    ->where('user_id', $userId)
                    ->lockForUpdate()
                    ->first();

                if (!$order) {
                    throw new \DomainException('Order tidak ditemukan.');
                }

                $payment = DB::table('payments')
                    ->where('order_id', $id)
                    ->lockForUpdate()
                    ->first();

                if (!$payment) {
                    throw new \DomainException('Payment tidak ditemukan.');
                }

                if ($payment->status === 'paid') {
                    return ['already' => true, 'points' => (int) floor($order->subtotal / 1000)];
                }

                DB::table('payments')
                    ->where('payment_id', $payment->payment_id)
                    ->update([
                        'status'      => 'paid',
                        'paid_at'     => now(),
                        'verified_by' => $userId,
                        'verified_at' => now(),
                    ]);

                DB::table('orders')
                    ->where('order_id', $id)
                    ->update(['status' => 'paid']);

                return ['already' => false, 'points' => (int) floor($order->subtotal / 1000)];
            });
        } catch (\DomainException $e) {
            return response()->json([
                'status'  => 'error',
                'message' => $e->getMessage()
            ], 404);
        } catch (\Throwable $e) {
            report($e);

            return response()->json([
                'status'  => 'error',
                'message' => 'Verifikasi gagal diproses.'
            ], 500);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Pembayaran terverifikasi.',
            'data'    => $result
        ]);
    }
}