<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class BuyerItemController extends Controller
{
    // GET /api/my-items -> barang milik buyer yang sudah lunas tapi belum masuk kiriman
    public function index()
    {
        $rows = DB::table('order_items as oi')
            ->join('orders as o', 'o.order_id', '=', 'oi.order_id')
            ->join('products as p', 'p.product_id', '=', 'oi.product_id')
            ->leftJoin('shipment_items as si', 'si.order_item_id', '=', 'oi.order_item_id')
            ->leftJoin('warehouse_holds as h', 'h.order_item_id', '=', 'oi.order_item_id')
            ->where('o.user_id', Auth::id())
            ->where('o.status', 'paid')
            ->whereNull('si.shipment_item_id')
            ->where(function ($q) {
                $q->whereNull('h.hold_id')->orWhere('h.status', 'held');
            })
            ->orderByDesc('oi.order_item_id')
            ->get([
                'oi.order_item_id', 'oi.order_id', 'oi.product_id',
                'oi.qty', 'oi.price_at_purchase',
                'p.product_code', 'p.product_name', 'p.image_url',
                'o.created_at',
            ]);

        return response()->json(['status' => 'success', 'data' => $rows]);
    }
}