<?php

namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class WarehouseConsignmentController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->query('status', 'in_transit');

        if (!in_array($status, ['in_transit', 'listed'], true)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Status tidak valid.'
            ], 422);
        }

        $rows = DB::table('consignments as c')
            ->join('products as p', 'p.product_id', '=', 'c.product_id')
            ->where('c.status', $status)
            ->orderByDesc('c.consignment_id')
            ->select(
                'c.consignment_id',
                'c.status',
                'c.seller_id',
                'c.agreed_price',
                'p.product_id',
                'p.product_code',
                'p.product_name',
                'p.stock',
                'p.is_active',
                'p.image_url'
            )
            ->get();

        return response()->json(['status' => 'success', 'data' => $rows]);
    }
    
    public function inspect(Request $request, $id)
    {
        $result = $request->input('result');
        $note = trim((string) $request->input('note', ''));

        if (!in_array($result, ['good', 'damaged'], true)) {
            return response()->json(['status' => 'error', 'message' => 'Hasil cek harus good atau damaged.'], 422);
        }

        if ($result === 'damaged' && $note === '') {
            return response()->json(['status' => 'error', 'message' => 'Barang rusak wajib diberi catatan.'], 422);
        }

        try {
            DB::statement('CALL sp_wh_record_inspection(?, ?, ?, ?::text)', [
                (int) $id,
                (int) Auth::id(),
                $result,
                $note === '' ? null : $note,
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            \Log::warning('inspeksi gudang gagal: ' . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => 'Gagal mencatat hasil cek.'], 422);
        }

        return response()->json(['status' => 'success', 'message' => 'Hasil cek tercatat, nunggu konfirmasi admin.']);
    }
}