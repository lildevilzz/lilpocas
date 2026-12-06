<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\AdminPaymentController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/health', function () {
    DB::connection()->getPdo();
    return response()->json([
        'status'   => 'ok',
        'database' => 'connected',
    ]);
});

Route::get('/test-admin', function () {
    return response()->json([
        'status' => 'success',
        'message' => 'Anda memiliki akses sebagai admin.'
    ]);
})->middleware([
    \Illuminate\Session\Middleware\StartSession::class,
    'role:3'
]);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);
Route::middleware('role:3')->group(function () {
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);
});

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])
    ->middleware(\Illuminate\Session\Middleware\StartSession::class);
Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware(\Illuminate\Session\Middleware\StartSession::class);

Route::middleware([
    \Illuminate\Session\Middleware\StartSession::class,
    'auth',
])->group(function () {
    Route::get('/wishlist', [\App\Http\Controllers\WishlistController::class, 'index']);
    Route::post('/wishlist', [\App\Http\Controllers\WishlistController::class, 'store']);
    Route::post('/wishlist/{product_id}/save', [\App\Http\Controllers\WishlistController::class, 'save']);
    Route::delete('/wishlist/{product_id}', [\App\Http\Controllers\WishlistController::class, 'destroy']);

    // Hanya buyer (1) dan seller (2) yang boleh belanja & minta kirim
    Route::middleware('role:1,2')->group(function () {
        Route::post('/checkout/start', [CheckoutController::class, 'start']);
        Route::post('/checkout', [CheckoutController::class, 'store']);
        Route::post('/orders/{id}/reupload', [\App\Http\Controllers\BuyerPaymentController::class, 'reupload']);
        Route::get('/shipments', [\App\Http\Controllers\ShipmentController::class, 'index']);
        Route::post('/shipments', [\App\Http\Controllers\ShipmentController::class, 'store']);
        Route::get('/my-items', [\App\Http\Controllers\BuyerItemController::class, 'index']);
        Route::get('/my-points', [\App\Http\Controllers\BuyerPointController::class, 'index']);
        Route::get('/my-orders', [\App\Http\Controllers\BuyerOrderController::class, 'index']);
        Route::get('/wtb', [\App\Http\Controllers\WtbController::class, 'index']);
        Route::post('/wtb', [\App\Http\Controllers\WtbController::class, 'store']);
        Route::get('/points', [\App\Http\Controllers\RedeemController::class, 'index']);
        Route::post('/redeem', [\App\Http\Controllers\RedeemController::class, 'store']);
    });

    // Hanya buyer (1) yang boleh mengajukan jadi seller
    Route::middleware('role:1')->group(function () {
        Route::get('/seller-application', [\App\Http\Controllers\SellerApplicationController::class, 'mine']);
        Route::post('/seller-application', [\App\Http\Controllers\SellerApplicationController::class, 'store']);
    });
});

Route::middleware('role:2')->prefix('seller')->group(function () {
    Route::get('/master-data', [\App\Http\Controllers\MasterDataController::class, 'index']);
    Route::get('/consignments', [\App\Http\Controllers\SellerConsignmentController::class, 'index']);
    Route::post('/consignments', [\App\Http\Controllers\SellerConsignmentController::class, 'store']);
    Route::post('/consignments/{id}/ship', [\App\Http\Controllers\SellerShipConsignmentController::class, 'ship']);
    Route::put('/consignments/{id}', [\App\Http\Controllers\SellerConsignmentController::class, 'update']);
    Route::delete('/consignments/{id}', [\App\Http\Controllers\SellerConsignmentController::class, 'destroy']);
});

Route::middleware('role:4')->prefix('warehouse')->group(function () {
    Route::get('/consignments', [\App\Http\Controllers\WarehouseConsignmentController::class, 'index']);
    Route::post('/consignments/{id}/inspect', [\App\Http\Controllers\WarehouseConsignmentController::class, 'inspect']);

    Route::get('/shipments', [\App\Http\Controllers\WarehouseShipmentController::class, 'index']);
    Route::post('/shipments/{id}/pack', [\App\Http\Controllers\WarehouseShipmentController::class, 'pack']);
    Route::post('/shipments/{id}/ship', [\App\Http\Controllers\WarehouseShipmentController::class, 'ship']);
    Route::post('/shipments/{id}/deliver', [\App\Http\Controllers\WarehouseShipmentController::class, 'deliver']);
});

Route::middleware('role:3')->prefix('admin')->group(function () {
    Route::get('/payments', [AdminPaymentController::class, 'index']);
    Route::post('/payments/{id}/approve', [AdminPaymentController::class, 'approve']);
    Route::post('/payments/{id}/reject', [\App\Http\Controllers\AdminPaymentRejectController::class, 'reject']);

    Route::get('/consignments', [\App\Http\Controllers\AdminConsignmentController::class, 'index']);
    Route::post('/consignments/{id}/approve', [\App\Http\Controllers\AdminConsignmentController::class, 'approve']);
    Route::post('/consignments/{id}/reject', [\App\Http\Controllers\AdminConsignmentController::class, 'reject']);
    Route::post('/consignments/{id}/publish', [\App\Http\Controllers\AdminConsignmentController::class, 'publish']);
     Route::post('/consignments/{id}/confirm', [\App\Http\Controllers\AdminConsignmentController::class, 'confirm']);
    Route::post('/consignments/{id}/settle', [\App\Http\Controllers\AdminConsignmentController::class, 'settle']);

    Route::get('/seller-applications', [\App\Http\Controllers\AdminSellerApplicationController::class, 'index']);
    Route::post('/seller-applications/{id}/approve', [\App\Http\Controllers\AdminSellerApplicationController::class, 'approve']);
    Route::post('/seller-applications/{id}/reject', [\App\Http\Controllers\AdminSellerApplicationController::class, 'reject']);
    Route::get('/wtb', [\App\Http\Controllers\WtbController::class, 'adminIndex']);

    Route::get('/reports/monthly-sales', function () {
        return response()->json(DB::table('v_monthly_sales')->get());
    });
    Route::get('/reports/shipping', function () {
        return response()->json(DB::table('v_shipping_recap')->get());
    });
    Route::get('/reports/supply', function () {
        return response()->json(DB::table('v_supply_recap')->get());
    });
    Route::get('/reports/settlement', function () {
        return response()->json(
            DB::table('v_consigner_settlement as v')
                ->leftJoin('seller_profiles as sp', 'sp.user_id', '=', 'v.seller_id')
                ->select('v.*', 'sp.shop_name')
                ->get()
        );
    });

    Route::get('/reports/sales-summary', function (\Illuminate\Http\Request $request) {
        $from = $request->query('from');
        $to = $request->query('to');
        if (($from && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $from)) || ($to && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $to))) {
            return response()->json(['message' => 'Format tanggal harus YYYY-MM-DD'], 422);
        }
        $range = function ($q) use ($from, $to) {
            if ($from) { $q->where('o.created_at', '>=', $from . ' 00:00:00'); }
            if ($to) { $q->where('o.created_at', '<=', $to . ' 23:59:59'); }
            return $q;
        };
        $daily = $range(DB::table('orders as o')->whereRaw("o.status::text = 'paid'"))
            ->selectRaw('o.created_at::date as tanggal, count(*) as jumlah_order, sum(o.total) as omzet')
            ->groupByRaw('o.created_at::date')->orderByRaw('o.created_at::date')->get();
        $top = $range(DB::table('order_items as oi')
            ->join('orders as o', 'o.order_id', '=', 'oi.order_id')
            ->join('products as p', 'p.product_id', '=', 'oi.product_id')
            ->whereRaw("o.status::text = 'paid'"))
            ->selectRaw('p.product_name, sum(oi.qty) as qty, sum(oi.qty * oi.price_at_purchase) as total')
            ->groupBy('p.product_name')->orderByDesc('total')->limit(5)->get();
        $status = $range(DB::table('payments as pay')->join('orders as o', 'o.order_id', '=', 'pay.order_id'))
            ->selectRaw('pay.status::text as status, count(*) as jumlah')
            ->groupByRaw('pay.status::text')->get();
        $sold = $range(DB::table('order_items as oi')
            ->join('orders as o', 'o.order_id', '=', 'oi.order_id')
            ->whereRaw("o.status::text = 'paid'"))
            ->selectRaw('coalesce(sum(oi.qty), 0) as kartu, coalesce(sum(oi.fee_amount), 0) as laba')->first();
        return response()->json([
            'daily' => $daily,
            'top' => $top,
            'status' => $status,
            'totals' => [
                'omzet' => $daily->sum('omzet'),
                'order' => $daily->sum('jumlah_order'),
                'kartu' => $sold->kartu,
                'laba' => $sold->laba,
            ],
        ]);
    });

    Route::get('/reports/sales-pdf', [\App\Http\Controllers\AdminReportPdfController::class, 'sales']);
        
    Route::get('/reports/points', function () {
        return response()->json(DB::table('v_user_points')->get());
    });
});