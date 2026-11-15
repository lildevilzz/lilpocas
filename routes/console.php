<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Batalkan order yang tidak dibayar lewat 2 jam dan kembalikan stok
\Illuminate\Support\Facades\Schedule::command('orders:cancel-expired')->everyFiveMinutes();
