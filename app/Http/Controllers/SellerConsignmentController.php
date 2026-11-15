<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SellerConsignmentController extends Controller
{
    // Fee konsinyasi per barang (ditanggung buyer)
    private const FEE = 5000;

    // GET /api/seller/consignments -> pengajuan milik seller yang login
    public function index()
    {
        $rows = DB::table('consignments as c')
            ->join('products as p', 'p.product_id', '=', 'c.product_id')
            ->leftJoin('members as m', 'm.member_id', '=', 'p.member_id')
            ->leftJoin('eras as e', 'e.era_id', '=', 'p.era_id')
            ->leftJoin('categories as k', 'k.category_id', '=', 'p.category_id')
            ->where('c.seller_id', Auth::id())
            ->orderByDesc('c.consignment_id')
            ->select(
                'c.consignment_id',
                'c.status',
                'c.agreed_price',
                'c.fee_amount',
                'c.submitted_at',
                'c.settled_at',
                'p.product_id',
                'p.product_code',
                'p.product_name',
                'p.price',
                'p.stock',
                'p.is_active',
                'p.type',
                'p.origin_country',
                'p.condition_grade',
                'p.description',
                'p.image_url',
                'm.stage_name as member_name',
                'e.era_name as era_name',
                'k.category_name as category_name'
            )
            ->get();

        return response()->json(['status' => 'success', 'data' => $rows]);
    }

    // POST /api/seller/consignments -> ajukan barang titipan baru (1 pengajuan = 1 barang)
    public function store(Request $request)
    {
        $v = $request->validate([
            'product_name'    => 'required|string|max:150',
            'member_id'       => 'required|integer|exists:members,member_id',
            'era_id'          => 'required|integer|exists:eras,era_id',
            'category_id'     => 'required|integer|exists:categories,category_id',
            'type'            => 'required|in:official,unofficial',
            'origin_country'  => 'required|in:KR,JP,CN,WEST,ID',
            'condition_grade' => 'required|in:sealed,mint,near_mint,very_good,good',
            'agreed_price'    => 'required|integer|min:1000|max:100000000',
            'description'     => 'nullable|string|max:500',
            'photo'           => 'nullable|file|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $agreed = (int) $v['agreed_price'];
        $price  = $agreed + self::FEE;

        // Simpan foto (kalau ada) ke storage/app/public/uploads/consignments
        $imagePath = null;
        if ($request->hasFile('photo')) {
            $imagePath = $request->file('photo')->store('uploads/consignments', 'public');
        }

        $result = DB::transaction(function () use ($v, $agreed, $price, $imagePath) {
            // Kode produk unik (dibuat backend)
            do {
                $code = 'CS-' . strtoupper(Str::random(8));
            } while (DB::table('products')->where('product_code', $code)->exists());

            $productId = DB::table('products')->insertGetId([
                'product_code'    => $code,
                'product_name'    => $v['product_name'],
                'member_id'       => $v['member_id'],
                'era_id'          => $v['era_id'],
                'category_id'     => $v['category_id'],
                'supplier_id'     => null,
                'type'            => $v['type'],
                'origin_country'  => $v['origin_country'],
                'condition_grade' => $v['condition_grade'],
                'price'           => $price,
                'stock'           => 1, // satu konsinyasi = satu barang
                'description'     => $v['description'] ?? null,
                'image_url'       => $imagePath,
                'is_active'       => false, // belum tayang sampai disetujui & masuk gudang
            ], 'product_id');

            $consignmentId = DB::table('consignments')->insertGetId([
                'seller_id'    => Auth::id(),
                'product_id'   => $productId,
                'status'       => 'pending',
                'fee_amount'   => self::FEE,
                'agreed_price' => $agreed,
            ], 'consignment_id');

            return [
                'consignment_id' => $consignmentId,
                'product_id'     => $productId,
                'product_code'   => $code,
                'agreed_price'   => $agreed,
                'fee_amount'     => self::FEE,
                'price'          => $price,
                'image_url'      => $imagePath,
                'status'         => 'pending',
            ];
        });

        return response()->json([
            'status'  => 'success',
            'message' => 'Pengajuan titipan terkirim, menunggu persetujuan admin.',
            'data'    => $result
        ], 201);
    }
}