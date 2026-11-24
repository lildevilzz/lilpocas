<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SellerApplicationController extends Controller
{
    // GET /api/seller-application : status pengajuan terakhir milik buyer yang login
    public function mine(Request $request)
    {
        $userId = $request->user()->user_id;

        $app = DB::table('seller_applications')
            ->where('user_id', $userId)
            ->orderByDesc('application_id')
            ->first();

        return response()->json([
            'status' => 'success',
            'data'   => $app,
        ]);
    }

    // POST /api/seller-application : buyer mengajukan jadi seller
    public function store(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'shopee_url' => 'required|url|max:255',
            'instagram'  => 'nullable|string|max:100',
            'tiktok'     => 'nullable|string|max:100',
            'note'       => 'nullable|string|max:300',
        ]);

        if ((int) $user->role_id === 2) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Akun kamu sudah menjadi seller.',
            ], 422);
        }

        $pending = DB::table('seller_applications')
            ->where('user_id', $user->user_id)
            ->where('status', 'pending')
            ->exists();

        if ($pending) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Pengajuan kamu masih menunggu keputusan admin.',
            ], 422);
        }

        DB::table('seller_applications')->insert([
            'user_id'    => $user->user_id,
            'shopee_url' => $data['shopee_url'],
            'instagram'  => $data['instagram'] ?? null,
            'tiktok'     => $data['tiktok'] ?? null,
            'note'       => $data['note'] ?? null,
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Pengajuan seller terkirim. Tunggu persetujuan admin.',
        ], 201);
    }
}