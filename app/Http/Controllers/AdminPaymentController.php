<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AdminPaymentController extends Controller
{
    // GET /api/admin/payments : daftar bukti yang menunggu verifikasi
    public function index()
    {
        $payments = DB::table('payments as p')
            ->join('orders as o', 'o.order_id', '=', 'p.order_id')
            ->join('users as u', 'u.user_id', '=', 'o.user_id')
            ->where('p.status', 'verifying')
            ->orderBy('p.payment_id')
            ->get([
                'p.payment_id', 'p.order_id', 'p.amount', 'p.method',
                'p.status', 'p.proof_url', 'o.created_at as order_created_at',
                'u.username', 'u.full_name',
            ]);

        $items = DB::table('order_items as oi')
            ->join('products as pr', 'pr.product_id', '=', 'oi.product_id')
            ->whereIn('oi.order_id', $payments->pluck('order_id'))
            ->get([
                'oi.order_id', 'oi.product_id', 'pr.product_code',
                'pr.product_name', 'oi.qty', 'oi.price_at_purchase',
            ])
            ->groupBy('order_id');

        $data = $payments->map(function ($p) use ($items) {
            $p->proof_url = $p->proof_url ? '/storage/' . $p->proof_url : null;
            $p->items = $items->get($p->order_id, collect())->values();
            return $p;
        });

        return response()->json([
            'status' => 'success',
            'data'   => $data->values(),
        ]);
    }

    // POST /api/admin/payments/{id}/approve : admin menyetujui bukti
    public function approve($id)
    {
        $adminId = Auth::id();

        try {
            DB::transaction(function () use ($id, $adminId) {
                $payment = DB::table('payments')
                    ->where('payment_id', $id)
                    ->lockForUpdate()
                    ->first();

                if (!$payment) {
                    throw new \DomainException('Pembayaran tidak ditemukan.');
                }

                if ($payment->status !== 'verifying') {
                    throw new \DomainException('Pembayaran ini tidak sedang menunggu verifikasi.');
                }

                // trigger trg_payment_paid jalan di sini (poin + warehouse_holds
                // + semua konsinyasi di order jadi awaiting_ship)
                DB::table('payments')
                    ->where('payment_id', $id)
                    ->update([
                        'status'      => 'paid',
                        'paid_at'     => now(),
                        'verified_by' => $adminId,
                        'verified_at' => now(),
                    ]);

                DB::table('orders')
                    ->where('order_id', $payment->order_id)
                    ->update(['status' => 'paid']);

                // BARU: aturan sold & settled untuk barang titipan
                $consignItems = DB::table('order_items')
                    ->where('order_id', $payment->order_id)
                    ->whereNotNull('consignment_id')
                    ->get(['consignment_id', 'product_id']);

                foreach ($consignItems as $ci) {
                    $stock = (int) DB::table('products')
                        ->where('product_id', $ci->product_id)
                        ->value('stock');

                    if ($stock === 0) {
                        // Laku habis: uang cair otomatis, produk tidak tayang lagi
                        DB::table('consignments')
                            ->where('consignment_id', $ci->consignment_id)
                            ->where('status', 'awaiting_ship')
                            ->update([
                                'status'     => 'settled',
                                'settled_at' => now(),
                            ]);

                        DB::table('products')
                            ->where('product_id', $ci->product_id)
                            ->update(['is_active' => false]);
                    } else {
                        // Stok masih sisa: tetap tayang
                        DB::table('consignments')
                            ->where('consignment_id', $ci->consignment_id)
                            ->where('status', 'awaiting_ship')
                            ->update(['status' => 'listed']);
                    }
                }
            });
        } catch (\DomainException $e) {
            return response()->json([
                'status'  => 'error',
                'message' => $e->getMessage(),
            ], 422);
        } catch (\Throwable $e) {
            report($e);
            return response()->json([
                'status'  => 'error',
                'message' => 'Verifikasi gagal diproses.',
            ], 500);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Pembayaran disetujui.',
        ]);
    }
}