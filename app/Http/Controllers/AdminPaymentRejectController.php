<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AdminPaymentRejectController extends Controller
{
    // Batas waktu buyer upload ulang (jam) -- samakan dengan BuyerPaymentController
    private const REUPLOAD_HOURS = 2;

    // Jeda tunggu (menit) sejak ditolak sebelum boleh upload ulang -- samakan dengan BuyerPaymentController
    private const REUPLOAD_DELAY_MINUTES = 30;

    // POST /api/admin/payments/{id}/reject
    // Admin menolak bukti bayar: verifying -> failed. Buyer boleh upload ulang
    // setelah jeda REUPLOAD_DELAY_MINUTES dan sebelum batas REUPLOAD_HOURS.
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

            $openAt = now()->addMinutes(self::REUPLOAD_DELAY_MINUTES)->format('H:i');

            return response()->json([
                'status'  => 'success',
                'message' => 'Bukti bayar ditolak. Buyer bisa upload ulang mulai pukul ' . $openAt
                             . ' (jeda ' . self::REUPLOAD_DELAY_MINUTES . ' menit) sampai '
                             . self::REUPLOAD_HOURS . ' jam sejak ditolak.'
            ]);
        });
    }
}