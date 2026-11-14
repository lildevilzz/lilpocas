<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class WishlistController extends Controller
{
    // GET /api/wishlist  -> wishlist milik user yang login
    public function index()
    {
        $rows = DB::table('wishlist as w')
            ->join('products as p', 'p.product_id', '=', 'w.product_id')
            ->where('w.user_id', Auth::id())
            ->orderBy('w.wishlist_id')
            ->select(
                'w.product_id',
                'p.product_name',
                'p.price',
                'p.stock',
                'p.is_active',
                'w.target_amount',
                'w.saved_amount'
            )
            ->get();

        return response()->json(['status' => 'success', 'data' => $rows]);
    }

    // POST /api/wishlist  body: {product_id}
    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|integer|min:1',
        ]);

        $pid = (int) $request->input('product_id');

        $product = DB::table('products')
            ->where('product_id', $pid)
            ->where('is_active', true)
            ->first();

        if (!$product) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Produk tidak tersedia.'
            ], 404);
        }

        $inserted = DB::table('wishlist')->insertOrIgnore([
            'user_id'       => Auth::id(),
            'product_id'    => $pid,
            'target_amount' => $product->price,
            'saved_amount'  => 0,
        ]);

        if ($inserted === 0) {
            return response()->json([
                'status'  => 'success',
                'message' => 'Produk sudah ada di wishlist.'
            ], 200);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Masuk wishlist.'
        ], 201);
    }

    // POST /api/wishlist/{product_id}/save  body: {amount} (default 10000)
    public function save(Request $request, $productId)
    {
        $request->validate([
            'amount' => 'nullable|integer|min:1|max:10000000',
        ]);

        $amount = (int) $request->input('amount', 10000);
        $userId = Auth::id();

        try {
            $result = DB::transaction(function () use ($userId, $productId, $amount) {
                $row = DB::table('wishlist')
                    ->where('user_id', $userId)
                    ->where('product_id', $productId)
                    ->lockForUpdate()
                    ->first();

                if (!$row) {
                    throw new \DomainException('Produk tidak ada di wishlist kamu.');
                }

                $product = DB::table('products')
                    ->where('product_id', $productId)
                    ->first();

                $target = $row->target_amount ?? ($product->price ?? 0);
                $newSaved = min($target, $row->saved_amount + $amount);

                DB::table('wishlist')
                    ->where('wishlist_id', $row->wishlist_id)
                    ->update(['saved_amount' => $newSaved]);

                return [
                    'product_id'    => (int) $productId,
                    'saved_amount'  => $newSaved,
                    'target_amount' => $target,
                ];
            });
        } catch (\DomainException $e) {
            return response()->json([
                'status'  => 'error',
                'message' => $e->getMessage()
            ], 404);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Saldo nabung diperbarui.',
            'data'    => $result
        ]);
    }

    // DELETE /api/wishlist/{product_id}
    public function destroy($productId)
    {
        $deleted = DB::table('wishlist')
            ->where('user_id', Auth::id())
            ->where('product_id', $productId)
            ->delete();

        if ($deleted === 0) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Produk tidak ada di wishlist kamu.'
            ], 404);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Dihapus dari wishlist.'
        ]);
    }
}