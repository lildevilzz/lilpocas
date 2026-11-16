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
                    $subtotal += $p->price * $qty;
                }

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
                'detail'  => app()->environment('local') ? $e->getMessage() : null,
            ], 500);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Pesanan dibuat, menunggu verifikasi admin.',
            'data'    => $result
        ], 201);
    }
}