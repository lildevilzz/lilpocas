<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class BuyerPaymentController extends Controller
{
    // Batas waktu upload ulang (jam) -- samakan dengan AdminPaymentRejectController
    private const REUPLOAD_HOURS = 2;

    // Jeda tunggu (menit) sejak ditolak sebelum boleh upload ulang -- samakan dengan AdminPaymentRejectController
    private const REUPLOAD_DELAY_MINUTES = 30;

    // POST /api/orders/{id}/reupload  (form-data: proof)
    // Buyer upload ulang bukti bayar yang ditolak: failed -> verifying
    public function reupload(Request $request, $id)
    {
        $request->validate([
            'proof' => 'required|file|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        // Pesanan harus milik buyer yang login
        $order = DB::table('orders')
            ->where('order_id', $id)
            ->where('user_id', Auth::id())
            ->first();

        if (!$order) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Pesanan tidak ditemukan.'
            ], 404);
        }

        return DB::transaction(function () use ($request, $id) {
            $payment = DB::table('payments')
                ->where('order_id', $id)
                ->orderByDesc('payment_id')
                ->lockForUpdate()
                ->first();

            if (!$payment || $payment->status !== 'failed') {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Pembayaran ini tidak sedang ditolak, jadi tidak bisa upload ulang.'
                ], 422);
            }

            $rejectedAt = Carbon::parse($payment->verified_at);
            $openAt     = $rejectedAt->copy()->addMinutes(self::REUPLOAD_DELAY_MINUTES);
            $deadline   = $rejectedAt->copy()->addHours(self::REUPLOAD_HOURS);

            if (now()->greaterThan($deadline)) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Batas waktu upload ulang sudah habis.'
                ], 422);
            }

            if (now()->lessThan($openAt)) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Upload ulang baru bisa mulai pukul ' . $openAt->format('H:i')
                                 . ' (jeda ' . self::REUPLOAD_DELAY_MINUTES . ' menit setelah ditolak).'
                ], 422);
            }

            $path = $request->file('proof')->store('uploads/payments', 'public');

            DB::table('payments')
                ->where('payment_id', $payment->payment_id)
                ->update([
                    'status'      => 'verifying',
                    'proof_url'   => $path,
                    'verified_by' => null,
                    'verified_at' => null,
                ]);

            return response()->json([
                'status'  => 'success',
                'message' => 'Bukti bayar baru terkirim, menunggu verifikasi admin.'
            ]);
        });
    }
}