<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class SellerShipConsignmentController extends Controller
{
    // POST /api/seller/consignments/{id}/ship
    // Seller menandai barang titipannya sudah dikirim ke gudang.
    // approved -> in_transit (hanya milik sendiri)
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

        // Hanya yang sudah disetujui yang boleh dikirim
        $updated = DB::table('consignments')
            ->where('consignment_id', $id)
            ->where('seller_id', Auth::id())
            ->where('status', 'approved')
            ->update(['status' => 'in_transit']);

        if ($updated === 0) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Barang ini belum disetujui atau sudah dikirim.'
            ], 422);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Barang ditandai sudah dikirim ke gudang.'
        ]);
    }
}