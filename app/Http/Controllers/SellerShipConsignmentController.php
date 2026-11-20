<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class SellerShipConsignmentController extends Controller
{
    public function ship($id)
    {
        $row = DB::table('consignments')
            ->where('consignment_id', $id)
            ->where('seller_id', Auth::id())
            ->first();

        if (!$row) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Pengajuan tidak ditemukan.'
            ], 404);
        }

        // BARU: seller baru boleh kirim setelah ada pembeli yang sudah di-ACC admin
        if ($row->status !== 'awaiting_ship') {
            return response()->json([
                'status'  => 'error',
                'message' => 'Barang ini belum waktunya dikirim (menunggu ada pembeli) atau sudah dikirim.'
            ], 422);
        }

        // BARU: perubahan status lewat prosedur database yang sudah teruji
        try {
            DB::statement('call public.sp_seller_ship_consignment(?, ?)', [(int) $id, (int) Auth::id()]);
        } catch (\Throwable $e) {
            report($e);
            return response()->json([
                'status'  => 'error',
                'message' => 'Gagal menandai barang sebagai dikirim.'
            ], 500);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Barang ditandai sudah dikirim ke gudang.'
        ]);
    }
}