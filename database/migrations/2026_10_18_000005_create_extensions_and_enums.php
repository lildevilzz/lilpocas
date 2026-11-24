
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            CREATE EXTENSION IF NOT EXISTS pgcrypto;

            CREATE TYPE buy_request_status AS ENUM (
                'open',
                'fulfilled',
                'closed'
            );

            CREATE TYPE condition_grade AS ENUM (
                'sealed',
                'mint',
                'near_mint',
                'very_good',
                'good'
            );

            CREATE TYPE consignment_status AS ENUM (
                'pending',
                'approved',
                'rejected',
                'awaiting_ship',
                'in_transit',
                'listed',
                'sold',
                'settled'
            );

            CREATE TYPE movement_type AS ENUM (
                'in',
                'out',
                'adjustment',
                'cancel_restore'
            );

            CREATE TYPE order_status AS ENUM (
                'pending',
                'paid',
                'packed',
                'shipped',
                'completed',
                'cancelled'
            );

            CREATE TYPE origin_country AS ENUM (
                'KR',
                'JP',
                'CN',
                'WEST',
                'ID'
            );

            CREATE TYPE payment_method AS ENUM (
                'mock_transfer',
                'qris_mock',
                'qris'
            );

            CREATE TYPE payment_status AS ENUM (
                'pending',
                'paid',
                'failed',
                'verifying'
            );

            CREATE TYPE point_type AS ENUM (
                'earn',
                'redeem'
            );

            CREATE TYPE product_type AS ENUM (
                'official',
                'unofficial'
            );

            CREATE TYPE shipment_status AS ENUM (
                'requested',
                'packing',
                'shipped',
                'delivered'
            );

            CREATE TYPE warehouse_hold_status AS ENUM (
                'held',
                'released',
                'shipped',
                'cancelled'
            );
        SQL);
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DROP TYPE IF EXISTS warehouse_hold_status;
            DROP TYPE IF EXISTS shipment_status;
            DROP TYPE IF EXISTS product_type;
            DROP TYPE IF EXISTS point_type;
            DROP TYPE IF EXISTS payment_status;
            DROP TYPE IF EXISTS payment_method;
            DROP TYPE IF EXISTS origin_country;
            DROP TYPE IF EXISTS order_status;
            DROP TYPE IF EXISTS movement_type;
            DROP TYPE IF EXISTS consignment_status;
            DROP TYPE IF EXISTS condition_grade;
            DROP TYPE IF EXISTS buy_request_status;
        SQL);
    }
};
