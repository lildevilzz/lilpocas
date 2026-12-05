<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class BuyerPaymentController extends Controller
{
    private const REUPLOAD_HOURS = 2;
    private const REUPLOAD_DELAY_MINUTES = 30;

    public function reupload(Request $request, $id)
    {
        $request->validate([
            'proof' => 'required|file|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $path = null;

        // BEGIN TRANSACTION
        DB::beginTransaction();

        try {
            // Pastikan pesanan milik buyer yang login
            $order = DB::table('orders')
                ->where('order_id', $id)
                ->where('user_id', Auth::id())
                ->lockForUpdate()
                ->first();

            if (!$order) {
                DB::rollBack();

                return response()->json([
                    'status' => 'error',
                    'message' => 'Pesanan tidak ditemukan.',
                ], 404);
            }

            // Ambil pembayaran terbaru dan kunci barisnya
            $payment = DB::table('payments')
                ->where('order_id', $id)
                ->orderByDesc('payment_id')
                ->lockForUpdate()
                ->first();

            if (!$payment || $payment->status !== 'failed') {
                DB::rollBack();

                return response()->json([
                    'status' => 'error',
                    'message' => 'Pembayaran ini tidak sedang ditolak, jadi tidak bisa upload ulang.',
                ], 422);
            }

            if (!$payment->verified_at) {
                DB::rollBack();

                return response()->json([
                    'status' => 'error',
                    'message' => 'Waktu penolakan pembayaran tidak ditemukan.',
                ], 422);
            }

            $rejectedAt = Carbon::parse($payment->verified_at);

            $openAt = $rejectedAt->copy()
                ->addMinutes(self::REUPLOAD_DELAY_MINUTES);

            $deadline = $rejectedAt->copy()
                ->addHours(self::REUPLOAD_HOURS);

            if (now()->greaterThan($deadline)) {
                DB::rollBack();

                return response()->json([
                    'status' => 'error',
                    'message' => 'Batas waktu upload ulang sudah habis.',
                ], 422);
            }

            if (now()->lessThan($openAt)) {
                DB::rollBack();

                return response()->json([
                    'status' => 'error',
                    'message' => 'Upload ulang baru bisa mulai pukul '
                        . $openAt->format('H:i')
                        . ' (jeda '
                        . self::REUPLOAD_DELAY_MINUTES
                        . ' menit setelah ditolak).',
                ], 422);
            }

            // Upload file baru
            $path = $request->file('proof')
                ->store('uploads/payments', 'public');

            // SAVEPOINT sebelum update pembayaran
            DB::statement('SAVEPOINT sp_update_payment');

            try {
                DB::table('payments')
                    ->where('payment_id', $payment->payment_id)
                    ->update([
                        'status' => 'verifying',
                        'proof_url' => $path,
                        'verified_by' => null,
                        'verified_at' => null,
                    ]);

                // Hapus savepoint setelah update berhasil
                DB::statement(
                    'RELEASE SAVEPOINT sp_update_payment'
                );

            } catch (\Throwable $e) {
                // Batalkan perubahan sejak savepoint
                DB::statement(
                    'ROLLBACK TO SAVEPOINT sp_update_payment'
                );

                throw $e;
            }

            // COMMIT jika semua proses berhasil
            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Bukti bayar baru terkirim, menunggu verifikasi admin.',
            ]);

        } catch (\Throwable $e) {
            // ROLLBACK seluruh transaksi jika terjadi error
            if (DB::transactionLevel() > 0) {
                DB::rollBack();
            }

            // Hapus file baru jika transaksi gagal
            if ($path) {
                Storage::disk('public')->delete($path);
            }

            throw $e;
        }
    }
}
