<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AdminPaymentRejectController extends Controller
{
    // Batas waktu buyer upload ulang (jam) -- samakan dengan BuyerPaymentController
    private const REUPLOAD_HOURS = 2;

    // POST /api/admin/payments/{id}/reject
    // Admin menolak bukti bayar: verifying -> failed. Buyer boleh upload ulang.
    public function reject($id)
    {
        return DB::transaction(function () use ($id) {
            $payment = DB::table('payments')
                ->where('payment_id', $id)
                ->lockForUpdate()
                ->first();

            if (!$payment) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Pembayaran tidak ditemukan.'
                ], 404);
            }

            if ($payment->status !== 'verifying') {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Pembayaran ini tidak sedang menunggu verifikasi.'
                ], 422);
            }

            DB::table('payments')
                ->where('payment_id', $id)
                ->update([
                    'status'      => 'failed',
                    'verified_by' => Auth::id(),
                    'verified_at' => now(),
                ]);

            return response()->json([
                'status'  => 'success',
                'message' => 'Bukti bayar ditolak. Buyer bisa upload ulang dalam '
                             . self::REUPLOAD_HOURS . ' jam.'
            ]);
        });
    }
}