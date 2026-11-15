<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WarehouseConsignmentController extends Controller
{
    // GET /api/warehouse/consignments?status=in_transit
    // Daftar titipan untuk gudang (default: yang sedang dalam perjalanan)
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

    // POST /api/warehouse/consignments/{id}/receive
    // Gudang menerima & mengecek barang: in_transit -> listed, produk tayang.
    public function receive($id)
    {
        return DB::transaction(function () use ($id) {
            $c = DB::table('consignments')
                ->where('consignment_id', $id)
                ->lockForUpdate()
                ->first();

            if (!$c) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Titipan tidak ditemukan.'
                ], 404);
            }

            if ($c->status !== 'in_transit') {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Titipan ini tidak sedang dalam perjalanan ke gudang.'
                ], 422);
            }

            DB::table('consignments')
                ->where('consignment_id', $id)
                ->update(['status' => 'listed']);

            DB::table('products')
                ->where('product_id', $c->product_id)
                ->update(['is_active' => true]);

            return response()->json([
                'status'  => 'success',
                'message' => 'Barang diterima gudang dan sekarang tayang di katalog.'
            ]);
        });
    }
}