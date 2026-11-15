<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ShipmentController extends Controller
{
    // Ongkir sementara (belum ada aturan resmi dari tim)
    private const FLAT_SHIPPING = 20000;

    // GET /api/shipments -> daftar kiriman milik buyer yang login
    public function index()
    {
        $shipments = DB::table('shipments')
            ->where('user_id', Auth::id())
            ->orderByDesc('shipment_id')
            ->get();

        $items = DB::table('shipment_items as si')
            ->join('order_items as oi', 'oi.order_item_id', '=','si.order_item_id')
            ->join('products as p', 'p.product_id', '=', 'oi.product_id')
            ->whereIn('si.shipment_id', $shipments->pluck('shipment_id'))
            ->get([
                'si.shipment_id', 'oi.order_item_id', 'oi.qty',
                'p.product_code', 'p.product_name',
            ])
            ->groupBy('shipment_id');

        $data = $shipments->map(function ($s) use ($items) {
            $s->items = $items->get($s->shipment_id, collect())->values();
            return $s;
        });

        return response()->json(['status' => 'success', 'data' => $data->values()]);
    }

    // POST /api/shipments -> buyer minta barangnya dikirim
    public function store(Request $request)
    {
        $v = $request->validate([
            'order_item_ids'   => 'required|array|min:1|max:50',
            'order_item_ids.*' => 'integer',
            'address'          => 'required|string|max:200',
            'city'             => 'required|string|max:80',
            'country'          => 'nullable|string|max:50',
            'channel'          => 'nullable|in:mandiri,shopee',
        ]);

        $ids = array_values(array_unique(array_map('intval', $v['order_item_ids'])));
        $userId = Auth::id();

        return DB::transaction(function () use ($v, $ids, $userId) {
            // Barang yang boleh dikirim: milik sendiri, order sudah paid,
            // belum masuk kiriman lain, dan (kalau ada di loker) statusnya masih held
            $items = DB::table('order_items as oi')
                ->join('orders as o', 'o.order_id', '=', 'oi.order_id')
                ->leftJoin('warehouse_holds as h', 'h.order_item_id', '=', 'oi.order_item_id')
                ->leftJoin('shipment_items as si', 'si.order_item_id', '=', 'oi.order_item_id')
                ->whereIn('oi.order_item_id', $ids)
                ->where('o.user_id', $userId)
                ->where('o.status', 'paid')
                ->whereNull('si.shipment_item_id')
                                ->where(function ($q) {
                    $q->whereNull('h.hold_id')->orWhere('h.status', 'held');
                })
                ->get(['oi.order_item_id', 'h.hold_id']);

            if ($items->count() !== count($ids)) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Ada barang yang tidak bisa dikirim (bukan milikmu, belum lunas, atau sudah masuk kiriman).'
                ], 422);
            }

            // Channel: mandiri (ongkir flat) atau shopee (ongkir 0, dibayar di Shopee)
            $channel  = $v['channel'] ?? 'mandiri';
            $shipCost = $channel === 'shopee' ? 0 : self::FLAT_SHIPPING;

            // Kode klaim unik, dibuat backend
            do {
                $code = 'USN-' . strtoupper(Str::random(5));
            } while (DB::table('shipments')->where('claim_code',$code)->exists());

            $shipmentId = DB::table('shipments')->insertGetId([
                'user_id'       => $userId,
                'claim_code'    => $code,
                'address'       => $v['address'],
                'city'          => $v['city'],
                'country'       => $v['country'] ?? 'Indonesia',
                'shipping_cost' => $shipCost,
                'channel'       => $channel,
                'status'        => 'requested',
            ], 'shipment_id');

            foreach ($items as $it) {
                DB::table('shipment_items')->insert([
                    'shipment_id'   => $shipmentId,
                    'order_item_id' => $it->order_item_id,
                ]);
            }

            // Barang di loker dilepas untuk dikirim
            $holdIds = $items->pluck('hold_id')->filter()->values();
            if ($holdIds->count() > 0) {
                DB::table('warehouse_holds')
                    ->whereIn('hold_id', $holdIds)
                    ->update(['status' => 'released']);
            }

            return response()->json([
                'status'  => 'success',
                'message' => 'Permintaan kirim terkirim.',
                'data'    => [
                    'shipment_id'   => $shipmentId,
                    'claim_code'    => $code,
                    'shipping_cost' => $shipCost,
                    'channel'       => $channel,
                    'status'        => 'requested',
                ],
            ], 201);
        });
    }
}