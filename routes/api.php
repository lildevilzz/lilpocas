<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CheckoutController;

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
        'role:2'
    ]);

   Route::get('/products', [ProductController::class, 'index']);
   Route::get('/products/{id}', [ProductController::class, 'show']);
   Route::post('/products', [ProductController::class, 'store']);
   Route::delete('/products/{id}', [ProductController::class, 'destroy']);
   Route::put('/products/{id}', [ProductController::class, 'update']);

   Route::post('/register', [AuthController::class, 'register']);
   Route::post('/login', [AuthController::class, 'login'])
    ->middleware(\Illuminate\Session\Middleware\StartSession::class);
   Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware(\Illuminate\Session\Middleware\StartSession::class);
   Route::middleware([\Illuminate\Session\Middleware\StartSession::class,
    'auth',
    ])->group(function () {
    Route::post('/checkout', [CheckoutController::class, 'store']);
    Route::post('/orders/{id}/mock-verify', [CheckoutController::class, 'mockVerify']);
    
});