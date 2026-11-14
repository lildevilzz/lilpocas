<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/seller', function () {
    return view('seller');
})->middleware('role:2');

Route::get('/admin', function () {
    return view('admin');
})->middleware('role:3');

Route::get('/warehouse', function () {
    return view('warehouse');
})->middleware('role:4');