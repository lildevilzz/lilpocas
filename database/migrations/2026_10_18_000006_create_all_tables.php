
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'

            CREATE TABLE allowed_consignment_transition (
                from_status varchar(30) NOT NULL,
                to_status varchar(30) NOT NULL
            );

            CREATE TABLE audit_log (
                audit_id BIGSERIAL NOT NULL,
                table_name varchar(63) NOT NULL,
                operation varchar(10) NOT NULL,
                row_id text,
                row_data jsonb,
                db_user varchar(63) NOT NULL DEFAULT
                    COALESCE(NULLIF(current_setting('app.web_user', true), ''), CURRENT_USER),
                changed_at timestamptz NOT NULL DEFAULT now()
            );

            CREATE TABLE buy_requests (
                buy_request_id SERIAL NOT NULL,
                user_id integer NOT NULL,
                item_description varchar(255) NOT NULL,
                member_id integer,
                era_id integer,
                budget_max numeric(10,2),
                status buy_request_status NOT NULL DEFAULT 'open',
                created_at timestamp without time zone NOT NULL DEFAULT now()
            );

            CREATE TABLE categories (
                category_id SERIAL NOT NULL,
                category_name varchar(50) NOT NULL
            );

            CREATE TABLE consignment_status_log (
                log_id BIGSERIAL NOT NULL,
                consignment_id integer NOT NULL,
                old_status varchar(30),
                new_status varchar(30) NOT NULL,
                changed_by varchar(63) NOT NULL DEFAULT
                    COALESCE(NULLIF(current_setting('app.web_user', true), ''), CURRENT_USER),
                changed_at timestamptz NOT NULL DEFAULT now()
            );

            CREATE TABLE consignments (
                consignment_id SERIAL NOT NULL,
                seller_id integer NOT NULL,
                product_id integer NOT NULL,
                status consignment_status NOT NULL DEFAULT 'pending',
                fee_amount numeric(10,2) NOT NULL DEFAULT 5000,
                agreed_price numeric(10,2) NOT NULL,
                submitted_at timestamp without time zone NOT NULL DEFAULT now(),
                approved_by integer,
                settled_at timestamp without time zone,
                updated_at timestamptz
            );

            CREATE TABLE eras (
                era_id SERIAL NOT NULL,
                group_id integer NOT NULL,
                era_name varchar(80) NOT NULL,
                release_year integer
            );

            CREATE TABLE groups (
                group_id SERIAL NOT NULL,
                group_name varchar(100) NOT NULL,
                company varchar(80),
                status varchar(20) NOT NULL DEFAULT 'active'
            );

            CREATE TABLE login_log (
                log_id BIGSERIAL NOT NULL,
                user_id integer NOT NULL,
                login_at timestamptz NOT NULL,
                db_user varchar(63) NOT NULL DEFAULT
                    COALESCE(NULLIF(current_setting('app.web_user', true), ''), CURRENT_USER)
            );

            CREATE TABLE members (
                member_id SERIAL NOT NULL,
                group_id integer NOT NULL,
                stage_name varchar(50) NOT NULL,
                full_name varchar(100),
                status varchar(20) NOT NULL DEFAULT 'active',
                left_date date,
                CONSTRAINT chk_members_status
                    CHECK (status IN ('active', 'inactive', 'left'))
            );

            CREATE TABLE order_items (
                order_item_id SERIAL NOT NULL,
                order_id integer NOT NULL,
                product_id integer NOT NULL,
                qty integer NOT NULL,
                price_at_purchase numeric(10,2) NOT NULL,
                fee_amount numeric(10,2) NOT NULL DEFAULT 0,
                consignment_id integer,
                unit_price numeric(12,2) NOT NULL DEFAULT 0
            );

            CREATE TABLE order_status_log (
                log_id BIGSERIAL NOT NULL,
                order_id integer NOT NULL,
                old_status varchar(30),
                new_status varchar(30) NOT NULL,
                changed_by varchar(63) NOT NULL DEFAULT
                    COALESCE(NULLIF(current_setting('app.web_user', true), ''), CURRENT_USER),
                changed_at timestamptz NOT NULL DEFAULT now()
            );

            CREATE TABLE orders (
                order_id SERIAL NOT NULL,
                user_id integer NOT NULL,
                status order_status NOT NULL DEFAULT 'pending',
                subtotal numeric(10,2) NOT NULL DEFAULT 0,
                shipping_cost numeric(10,2) NOT NULL DEFAULT 0,
                total numeric(10,2) NOT NULL,
                ship_city varchar(50) NOT NULL,
                ship_country varchar(50) NOT NULL,
                ship_address varchar(255) NOT NULL,
                created_at timestamp without time zone NOT NULL DEFAULT now(),
                updated_at timestamptz
            );

            CREATE TABLE payment_log (
                log_id BIGSERIAL NOT NULL,
                payment_id integer,
                order_id integer,
                old_status varchar(30),
                new_status varchar(30),
                amount numeric(12,2),
                changed_by varchar(63) NOT NULL DEFAULT
                    COALESCE(NULLIF(current_setting('app.web_user', true), ''), CURRENT_USER),
                changed_at timestamptz NOT NULL DEFAULT now()
            );

            CREATE TABLE payments (
                payment_id SERIAL NOT NULL,
                order_id integer NOT NULL,
                amount numeric(10,2) NOT NULL,
                method payment_method NOT NULL,
                status payment_status NOT NULL DEFAULT 'pending',
                proof_url varchar(255),
                paid_at timestamp without time zone,
                verified_by integer,
                verified_at timestamp without time zone,
                updated_at timestamptz,
                CONSTRAINT chk_payments_proof_url
                    CHECK (proof_url IS NULL OR proof_url LIKE 'uploads/payments/%')
            );

            CREATE TABLE points_ledger (
                ledger_id SERIAL NOT NULL,
                user_id integer NOT NULL,
                order_id integer,
                reward_id integer,
                change_amount integer NOT NULL,
                type point_type NOT NULL,
                created_at timestamp without time zone NOT NULL DEFAULT now()
            );

            CREATE TABLE price_history (
                log_id BIGSERIAL NOT NULL,
                product_id integer NOT NULL,
                old_price numeric(12,2),
                new_price numeric(12,2) NOT NULL,
                changed_by varchar(63) NOT NULL DEFAULT
                    COALESCE(NULLIF(current_setting('app.web_user', true), ''), CURRENT_USER),
                changed_at timestamptz NOT NULL DEFAULT now()
            );

            CREATE TABLE products (
                product_id SERIAL NOT NULL,
                product_code varchar(30) NOT NULL,
                product_name varchar(150) NOT NULL,
                member_id integer NOT NULL,
                era_id integer NOT NULL,
                category_id integer NOT NULL,
                supplier_id integer,
                type product_type NOT NULL,
                origin_country origin_country NOT NULL,
                condition_grade condition_grade NOT NULL,
                price numeric(10,2) NOT NULL,
                stock integer NOT NULL,
                description text,
                image_url varchar(255),
                is_active boolean NOT NULL DEFAULT true,
                updated_at timestamptz,
                sold_count integer NOT NULL DEFAULT 0
            );

            CREATE TABLE rewards (
                reward_id SERIAL NOT NULL,
                reward_name varchar(100) NOT NULL,
                points_cost integer NOT NULL DEFAULT 100,
                stock integer NOT NULL DEFAULT 0,
                image_url varchar(255),
                label_code varchar(8),
                description varchar(150),
                updated_at timestamptz
            );

            CREATE TABLE roles (
                role_id SERIAL NOT NULL,
                role_name varchar(20) NOT NULL
            );

            CREATE TABLE seller_profiles (
                user_id integer NOT NULL,
                shop_name varchar(100),
                bank_name varchar(50),
                bank_account_no varchar(30)
            );

            CREATE TABLE shipment_items (
                shipment_item_id SERIAL NOT NULL,
                shipment_id integer NOT NULL,
                order_item_id integer NOT NULL
            );

            CREATE TABLE shipments (
                shipment_id SERIAL NOT NULL,
                user_id integer NOT NULL,
                reward_id integer,
                claim_code varchar(20) NOT NULL,
                tracking_number varchar(50),
                carrier varchar(50),
                address varchar(255) NOT NULL,
                city varchar(50) NOT NULL,
                country varchar(50) NOT NULL,
                shipping_cost numeric(10,2) NOT NULL DEFAULT 0,
                channel varchar(20) NOT NULL DEFAULT 'mandiri',
                shopee_order_ref varchar(50),
                status shipment_status NOT NULL DEFAULT 'requested',
                shipped_by integer,
                shipped_at timestamp without time zone,
                CONSTRAINT chk_shipments_channel
                    CHECK (channel IN ('mandiri', 'shopee')),
                CONSTRAINT chk_shipments_shopee_cost
                    CHECK (channel <> 'shopee' OR shipping_cost = 0)
            );

            CREATE TABLE stock_movements (
                movement_id SERIAL NOT NULL,
                product_id integer NOT NULL,
                user_id integer NOT NULL,
                change_type movement_type NOT NULL,
                qty integer NOT NULL,
                reference_note varchar(255),
                created_at timestamp without time zone NOT NULL DEFAULT now(),
                note varchar(255)
            );

            CREATE TABLE suppliers (
                supplier_id SERIAL NOT NULL,
                supplier_name varchar(100) NOT NULL,
                country varchar(50),
                contact_info varchar(255)
            );

            CREATE TABLE users (
                user_id SERIAL NOT NULL,
                username varchar(50) NOT NULL,
                role_id integer NOT NULL,
                full_name varchar(100) NOT NULL,
                email varchar(100) NOT NULL,
                password_hash varchar(255) NOT NULL,
                phone varchar(20),
                address varchar(255),
                city varchar(50),
                province varchar(50),
                country varchar(50) NOT NULL DEFAULT 'Indonesia',
                postal_code varchar(10),
                created_at timestamp without time zone NOT NULL DEFAULT now(),
                updated_at timestamptz,
                last_login timestamptz,
                is_seller boolean NOT NULL DEFAULT false
            );

            CREATE TABLE warehouse_holds (
                hold_id SERIAL NOT NULL,
                order_item_id integer NOT NULL,
                qty integer NOT NULL,
                status warehouse_hold_status NOT NULL DEFAULT 'held',
                received_by integer,
                stored_at timestamp without time zone NOT NULL DEFAULT now(),
                note varchar(255)
            );

            CREATE TABLE wishlist (
                wishlist_id SERIAL NOT NULL,
                user_id integer NOT NULL,
                product_id integer NOT NULL,
                target_amount numeric(10,2),
                saved_amount numeric(10,2) NOT NULL DEFAULT 0
            );

        SQL);
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DROP TABLE IF EXISTS wishlist;
            DROP TABLE IF EXISTS warehouse_holds;
            DROP TABLE IF EXISTS users;
            DROP TABLE IF EXISTS suppliers;
            DROP TABLE IF EXISTS stock_movements;
            DROP TABLE IF EXISTS shipments;
            DROP TABLE IF EXISTS shipment_items;
            DROP TABLE IF EXISTS seller_profiles;
            DROP TABLE IF EXISTS roles;
            DROP TABLE IF EXISTS rewards;
            DROP TABLE IF EXISTS products;
            DROP TABLE IF EXISTS price_history;
            DROP TABLE IF EXISTS points_ledger;
            DROP TABLE IF EXISTS payments;
            DROP TABLE IF EXISTS payment_log;
            DROP TABLE IF EXISTS orders;
            DROP TABLE IF EXISTS order_status_log;
            DROP TABLE IF EXISTS order_items;
            DROP TABLE IF EXISTS members;
            DROP TABLE IF EXISTS login_log;
            DROP TABLE IF EXISTS groups;
            DROP TABLE IF EXISTS eras;
            DROP TABLE IF EXISTS consignments;
            DROP TABLE IF EXISTS consignment_status_log;
            DROP TABLE IF EXISTS categories;
            DROP TABLE IF EXISTS buy_requests;
            DROP TABLE IF EXISTS audit_log;
            DROP TABLE IF EXISTS allowed_consignment_transition;
        SQL);
    }
};
