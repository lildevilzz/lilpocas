<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    private const KOLOM_PUBLIK = [
        'product_id',
        'product_code',
        'product_name',
        'member_id',
        'era_id',
        'category_id',
        'type',
        'origin_country',
        'condition_grade',
        'price',
        'stock',
        'description',
        'image_url',
        'is_active',
    ];

    private function eraName()
    {
        return DB::table('eras')
            ->select('era_name')
            ->whereColumn('eras.era_id', 'products.era_id')
            ->limit(1);
    }

    private function memberName()
    {
        return DB::table('members')
            ->select('stage_name')
            ->whereColumn('members.member_id', 'products.member_id')
            ->limit(1);
    }

    public function index(Request $request)
    {
        $query = Product::query()
            ->select(self::KOLOM_PUBLIK)
            ->addSelect([
                'era_name' => $this->eraName(),
                'member_name' => $this->memberName(),
            ])
            ->where(function ($q) {
                $q->where('is_active', true)
                    ->orWhere('stock', 0);
            });

        if ($request->filled('q')) {
            $keyword = trim($request->query('q'));

            $query->where(function ($q) use ($keyword) {
                $q->where('product_code', 'ILIKE', "%{$keyword}%")
                    ->orWhere('product_name', 'ILIKE', "%{$keyword}%")
                    ->orWhere('description', 'ILIKE', "%{$keyword}%");
            });
        }

        if ($request->filled('type')) {
            $query->where(
                'type',
                $request->query('type')
            );
        }

        if ($request->filled('origin_country')) {
            $query->where(
                'origin_country',
                $request->query('origin_country')
            );
        }

        if ($request->filled('category_id')) {
            $query->where(
                'category_id',
                $request->query('category_id')
            );
        }

        if ($request->filled('member_id')) {
            $query->where(
                'member_id',
                $request->query('member_id')
            );
        }

        $products = $query->get();

        return response()->json([
            'status' => 'success',
            'data' => $products,
        ]);
    }

    public function show($id)
    {
        $product = Product::where(function ($q) {
                $q->where('is_active', true)
                    ->orWhere('stock', 0);
            })
            ->select(self::KOLOM_PUBLIK)
            ->addSelect([
                'era_name' => $this->eraName(),
                'member_name' => $this->memberName(),
            ])
            ->find($id);

        if (!$product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $product,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_code' => 'required|string|max:50|unique:products,product_code',
            'product_name' => 'required|string|max:150',
            'member_id' => 'nullable|integer',
            'era_id' => 'nullable|integer',
            'category_id' => 'nullable|integer',
            'supplier_id' => 'nullable|integer',
            'type' => 'required|string',
            'origin_country' => 'required|string',
            'condition_grade' => 'required|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'description' => 'nullable|string',
            'photo' => 'nullable|file|mimes:jpg,jpeg,png,webp|max:5120',
            'is_active' => 'boolean',
        ]);

        unset($validated['photo']);

        $imagePath = null;

        if ($request->hasFile('photo')) {
            $imagePath = $request->file('photo')
                ->store('uploads/products', 'public');

            $validated['image_url'] = $imagePath;
        }

        // BEGIN TRANSACTION
        DB::beginTransaction();

        try {
            // SAVEPOINT
            DB::statement('SAVEPOINT sp_insert_product');

            try {
                $product = Product::create($validated);

                // RELEASE SAVEPOINT
                DB::statement(
                    'RELEASE SAVEPOINT sp_insert_product'
                );

            } catch (\Throwable $e) {
                // ROLLBACK TO SAVEPOINT
                DB::statement(
                    'ROLLBACK TO SAVEPOINT sp_insert_product'
                );

                throw $e;
            }

            // COMMIT
            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Produk berhasil ditambahkan.',
                'data' => $product,
            ], 201);

        } catch (\Throwable $e) {
            // ROLLBACK TRANSACTION
            if (DB::transactionLevel() > 0) {
                DB::rollBack();
            }

            // Hapus foto jika transaksi gagal
            if ($imagePath) {
                Storage::disk('public')->delete($imagePath);
            }

            throw $e;
        }
    }

    public function destroy($id)
    {
        // BEGIN TRANSACTION
        DB::beginTransaction();

        try {
            $product = Product::where('product_id', $id)
                ->lockForUpdate()
                ->first();

            if (!$product) {
                DB::rollBack();

                return response()->json([
                    'status' => 'error',
                    'message' => 'Produk tidak ditemukan.',
                ], 404);
            }

            $imagePath = $product->image_url;

            // SAVEPOINT
            DB::statement('SAVEPOINT sp_delete_product');

            try {
                $product->delete();

                // RELEASE SAVEPOINT
                DB::statement(
                    'RELEASE SAVEPOINT sp_delete_product'
                );

            } catch (\Throwable $e) {
                // ROLLBACK TO SAVEPOINT
                DB::statement(
                    'ROLLBACK TO SAVEPOINT sp_delete_product'
                );

                throw $e;
            }

            // COMMIT
            DB::commit();

            // Hapus foto setelah transaksi berhasil
            if ($imagePath) {
                Storage::disk('public')->delete($imagePath);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Produk berhasil dihapus.',
            ]);

        } catch (\Throwable $e) {
            // ROLLBACK TRANSACTION
            if (DB::transactionLevel() > 0) {
                DB::rollBack();
            }

            throw $e;
        }
    }

    public function update(Request $request, $id)
    {
        $product = Product::find($id);

        if (!$product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validate([
            'product_code' => 'sometimes|string|max:50|unique:products,product_code,' . $id . ',product_id',
            'product_name' => 'sometimes|string|max:150',
            'member_id' => 'nullable|integer',
            'era_id' => 'nullable|integer',
            'category_id' => 'nullable|integer',
            'supplier_id' => 'nullable|integer',
            'type' => 'sometimes|string',
            'origin_country' => 'sometimes|string',
            'condition_grade' => 'sometimes|string',
            'price' => 'sometimes|numeric|min:0',
            'stock' => 'sometimes|integer|min:0',
            'description' => 'nullable|string',
            'photo' => 'nullable|file|mimes:jpg,jpeg,png,webp|max:5120',
            'is_active' => 'boolean',
        ]);

        unset($validated['photo']);

        $newPath = null;
        $oldPath = null;

        if ($request->hasFile('photo')) {
            $newPath = $request->file('photo')
                ->store('uploads/products', 'public');

            $validated['image_url'] = $newPath;
        }

        // BEGIN TRANSACTION
        DB::beginTransaction();

        try {
            // Ambil ulang produk dengan lock
            $product = Product::where('product_id', $id)
                ->lockForUpdate()
                ->first();

            if (!$product) {
                DB::rollBack();

                if ($newPath) {
                    Storage::disk('public')->delete($newPath);
                }

                return response()->json([
                    'status' => 'error',
                    'message' => 'Produk tidak ditemukan.',
                ], 404);
            }

            $oldPath = $product->image_url;

            // SAVEPOINT
            DB::statement('SAVEPOINT sp_update_product');

            try {
                $product->update($validated);

                // RELEASE SAVEPOINT
                DB::statement(
                    'RELEASE SAVEPOINT sp_update_product'
                );

            } catch (\Throwable $e) {
                // ROLLBACK TO SAVEPOINT
                DB::statement(
                    'ROLLBACK TO SAVEPOINT sp_update_product'
                );

                throw $e;
            }

            // COMMIT
            DB::commit();

            // Hapus foto lama setelah commit berhasil
            if ($newPath && $oldPath) {
                Storage::disk('public')->delete($oldPath);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Produk berhasil diperbarui.',
                'data' => $product,
            ]);

        } catch (\Throwable $e) {
            // ROLLBACK TRANSACTION
            if (DB::transactionLevel() > 0) {
                DB::rollBack();
            }

            // Hapus foto baru jika transaksi gagal
            if ($newPath) {
                Storage::disk('public')->delete($newPath);
            }

            throw $e;
        }
    }
}
