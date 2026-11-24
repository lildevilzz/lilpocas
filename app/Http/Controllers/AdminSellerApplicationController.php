<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminSellerApplicationController extends Controller
{
    // GET /api/admin/seller-applications?status=pending
    public function index(Request $request)
    {
        $status = $request->query('status');

        $q = DB::table('seller_applications as a')
            ->join('users as u', 'u.user_id', '=', 'a.user_id')
            ->select(
                'a.application_id', 'a.user_id', 'u.username', 'u.full_name', 'u.email',
                'a.shopee_url', 'a.instagram', 'a.tiktok', 'a.note',
                'a.status', 'a.reject_reason', 'a.created_at', 'a.decided_at'
            )
            ->orderByDesc('a.application_id');

        if ($status) {
            $q->where('a.status', $status);
        }

        return response()->json([
            'status' => 'success',
            'data'   => $q->get(),
        ]);
    }

    // POST /api/admin/seller-applications/{id}/approve
    public function approve(Request $request, $id)
    {
        $adminId = $request->user()->user_id;

        return DB::transaction(function () use ($id, $adminId) {
            $app = DB::table('seller_applications')
                ->where('application_id', $id)
                ->lockForUpdate()
                ->first();

            if (!$app) {
                return response()->json([
                    'status' => 'error', 'message' => 'Pengajuan tidak ditemukan.'
                ], 404);
            }

            if ($app->status !== 'pending') {
                return response()->json([
                    'status' => 'error', 'message' => 'Pengajuan ini sudah diputuskan.'
                ], 422);
            }

            DB::table('users')
                ->where('user_id', $app->user_id)
                ->update(['role_id' => 2, 'is_seller' => true]);

            $hasProfile = DB::table('seller_profiles')
                ->where('user_id', $app->user_id)
                ->exists();

            if (!$hasProfile) {
                DB::table('seller_profiles')->insert(['user_id' => $app->user_id]);
            }

            DB::table('seller_applications')
                ->where('application_id', $id)
                ->update([
                    'status'     => 'approved',
                    'decided_at' => now(),
                    'decided_by' => $adminId,
                ]);

            return response()->json([
                'status'  => 'success',
                'message' => 'Pengajuan disetujui. Akun sekarang menjadi seller.',
            ]);
        });
    }

    // POST /api/admin/seller-applications/{id}/reject
    public function reject(Request $request, $id)
    {
        $data = $request->validate([
            'reason' => 'nullable|string|max:200',
        ]);

        $adminId = $request->user()->user_id;

        $app = DB::table('seller_applications')->where('application_id', $id)->first();

        if (!$app) {
            return response()->json([
                'status' => 'error', 'message' => 'Pengajuan tidak ditemukan.'
            ], 404);
        }

        // Update bersyarat: hanya jika masih pending (aman dari klik ganda)
        $changed = DB::table('seller_applications')
            ->where('application_id', $id)
            ->where('status', 'pending')
            ->update([
                'status'        => 'rejected',
                'reject_reason' => $data['reason'] ?? null,
                'decided_at'    => now(),
                'decided_by'    => $adminId,
            ]);

        if (!$changed) {
            return response()->json([
                'status' => 'error', 'message' => 'Pengajuan ini sudah diputuskan.'
            ], 422);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Pengajuan ditolak.',
        ]);
    }
}