<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'

-- ============================================================================
-- IMPLEMENTASI TCL (TRANSACTION CONTROL LANGUAGE) - DATABASE LIL POCAS
-- Mencakup: BEGIN, SAVEPOINT, ROLLBACK TO SAVEPOINT, COMMIT, dan ROLLBACK
-- ============================================================================

-- ============================================================================
-- SKENARIO 1: TRANSAKSI CHECKOUT ORDER & POTONG STOK (BEGIN -> COMMIT)
-- ============================================================================
BEGIN;

-- 1. Buat header order baru untuk user_id = 5
INSERT INTO public.orders (user_id, status, subtotal, shipping_cost, total, ship_city, ship_country, ship_address)
VALUES (5, 'pending', 90000.00, 15000.00, 105000.00, 'Medan', 'Indonesia', 'Jl. Dr Mansyur No. 10');

-- 2. Tambahkan item produk (trigger otomatis mengurangi stok & mencatat stock_movements)
INSERT INTO public.order_items (order_id, product_id, qty, price_at_purchase, fee_amount, unit_price)
VALUES (currval('public.orders_order_id_seq'), 1, 1, 90000.00, 0.00, 90000.00);

-- 3. Buat tagihan pembayaran awal
INSERT INTO public.payments (order_id, amount, method, status)
VALUES (currval('public.orders_order_id_seq'), 105000.00, 'qris', 'pending');

-- Simpan seluruh perubahan secara permanen jika semua query sukses
COMMIT;


-- ============================================================================
-- SKENARIO 2: PENUKARAN POIN REWARD DENGAN SAVEPOINT (SAVEPOINT & ROLLBACK)
-- ============================================================================
BEGIN;

-- 1. Catat penggunaan poin (redeem) untuk user_id = 5
INSERT INTO public.points_ledger (user_id, reward_id, change_amount, type)
VALUES (5, 2, -100, 'redeem');

-- Tandai titik aman transaksi setelah pengurangan poin berhasil
SAVEPOINT sp_poin_terpotong;

-- 2. Kurangi stok reward_id = 2
UPDATE public.rewards
SET stock = stock - 1
WHERE reward_id = 2 AND stock > 0;

-- Simulasi kondisi jika input pengiriman reward salah/gagal, batalkan sebagian ke savepoint
SAVEPOINT sp_sebelum_kirim;

INSERT INTO public.shipments (user_id, reward_id, claim_code, address, city, country, channel, status)
VALUES (5, 2, 'RW-TEST999', 'Alamat Salah', 'Medan', 'Indonesia', 'mandiri', 'requested');

-- Batalkan hanya proses insert shipment tanpa membatalkan potongan poin & stok reward
ROLLBACK TO SAVEPOINT sp_sebelum_kirim;

-- Masukkan data pengiriman yang benar
INSERT INTO public.shipments (user_id, reward_id, claim_code, address, city, country, channel, status)
VALUES (5, 2, 'RW-VALID01', 'Jl. Gerilya Gg. Merdeka', 'Medan', 'Indonesia', 'mandiri', 'requested');

-- Sahkan transaksi secara keseluruhan
COMMIT;


-- ============================================================================
-- SKENARIO 3: PEMBATALAN TRANSAKSI PENUH (BEGIN -> ROLLBACK)
-- ============================================================================
BEGIN;

-- Contoh: Admin memanggil prosedur verifikasi pembayaran atau update harga
CALL public.sp_update_product_price(1, 95000.00);

-- Terjadi kesalahan input / pembatalan dari admin sebelum transaksi disahkan
-- Seluruh perubahan harga dan log di price_history akan dibatalkan otomatis
ROLLBACK;

SQL);
    }

    public function down(): void
    {
        // Sengaja kosong: skrip ini mengubah data transaksi
        // dan tidak bisa dibalik otomatis.
    }
};