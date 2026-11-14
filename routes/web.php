<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/seller', function () {
    return view('seller');
});

Route::get('/admin', function () {
    return view('admin');
});

Route::get('/warehouse', function () {
    return view('warehouse');
});