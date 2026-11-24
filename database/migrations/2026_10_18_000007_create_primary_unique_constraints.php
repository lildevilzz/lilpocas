
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'

            -- PRIMARY KEY

            ALTER TABLE allowed_consignment_transition
                ADD CONSTRAINT allowed_consignment_transition_pkey
                PRIMARY KEY (from_status, to_status);

            ALTER TABLE audit_log
                ADD CONSTRAINT audit_log_pkey
                PRIMARY KEY (audit_id);

            ALTER TABLE buy_requests
                ADD CONSTRAINT buy_requests_pkey
                PRIMARY KEY (buy_request_id);

            ALTER TABLE categories
                ADD CONSTRAINT categories_pkey
                PRIMARY KEY (category_id);

            ALTER TABLE consignment_status_log
                ADD CONSTRAINT consignment_status_log_pkey
                PRIMARY KEY (log_id);

            ALTER TABLE consignments
                ADD CONSTRAINT consignments_pkey
                PRIMARY KEY (consignment_id);

            ALTER TABLE eras
                ADD CONSTRAINT eras_pkey
                PRIMARY KEY (era_id);

            ALTER TABLE groups
                ADD CONSTRAINT groups_pkey
                PRIMARY KEY (group_id);

            ALTER TABLE login_log
                ADD CONSTRAINT login_log_pkey
                PRIMARY KEY (log_id);

            ALTER TABLE members
                ADD CONSTRAINT members_pkey
                PRIMARY KEY (member_id);

            ALTER TABLE order_items
                ADD CONSTRAINT order_items_pkey
                PRIMARY KEY (order_item_id);

            ALTER TABLE order_status_log
                ADD CONSTRAINT order_status_log_pkey
                PRIMARY KEY (log_id);

            ALTER TABLE orders
                ADD CONSTRAINT orders_pkey
                PRIMARY KEY (order_id);

            ALTER TABLE payment_log
                ADD CONSTRAINT payment_log_pkey
                PRIMARY KEY (log_id);

            ALTER TABLE payments
                ADD CONSTRAINT payments_pkey
                PRIMARY KEY (payment_id);

            ALTER TABLE points_ledger
                ADD CONSTRAINT points_ledger_pkey
                PRIMARY KEY (ledger_id);

            ALTER TABLE price_history
                ADD CONSTRAINT price_history_pkey
                PRIMARY KEY (log_id);

            ALTER TABLE products
                ADD CONSTRAINT products_pkey
                PRIMARY KEY (product_id);

            ALTER TABLE rewards
                ADD CONSTRAINT rewards_pkey
                PRIMARY KEY (reward_id);

            ALTER TABLE roles
                ADD CONSTRAINT roles_pkey
                PRIMARY KEY (role_id);

            ALTER TABLE seller_profiles
                ADD CONSTRAINT seller_profiles_pkey
                PRIMARY KEY (user_id);

            ALTER TABLE shipment_items
                ADD CONSTRAINT shipment_items_pkey
                PRIMARY KEY (shipment_item_id);

            ALTER TABLE shipments
                ADD CONSTRAINT shipments_pkey
                PRIMARY KEY (shipment_id);

            ALTER TABLE stock_movements
                ADD CONSTRAINT stock_movements_pkey
                PRIMARY KEY (movement_id);

            ALTER TABLE suppliers
                ADD CONSTRAINT suppliers_pkey
                PRIMARY KEY (supplier_id);

            ALTER TABLE users
                ADD CONSTRAINT users_pkey
                PRIMARY KEY (user_id);

            ALTER TABLE warehouse_holds
                ADD CONSTRAINT warehouse_holds_pkey
                PRIMARY KEY (hold_id);

            ALTER TABLE wishlist
                ADD CONSTRAINT wishlist_pkey
                PRIMARY KEY (wishlist_id);


            -- UNIQUE CONSTRAINT

            ALTER TABLE categories
                ADD CONSTRAINT categories_category_name_key
                UNIQUE (category_name);

            ALTER TABLE consignments
                ADD CONSTRAINT consignments_product_id_key
                UNIQUE (product_id);

            ALTER TABLE eras
                ADD CONSTRAINT uk_group_era
                UNIQUE (group_id, era_name);

            ALTER TABLE groups
                ADD CONSTRAINT groups_group_name_key
                UNIQUE (group_name);

            ALTER TABLE members
                ADD CONSTRAINT uk_group_stage
                UNIQUE (group_id, stage_name);

            ALTER TABLE payments
                ADD CONSTRAINT payments_order_id_key
                UNIQUE (order_id);

            ALTER TABLE products
                ADD CONSTRAINT products_product_code_key
                UNIQUE (product_code);

            ALTER TABLE roles
                ADD CONSTRAINT roles_role_name_key
                UNIQUE (role_name);

            ALTER TABLE shipment_items
                ADD CONSTRAINT shipment_items_order_item_id_key
                UNIQUE (order_item_id);

            ALTER TABLE shipments
                ADD CONSTRAINT shipments_claim_code_key
                UNIQUE (claim_code);

            ALTER TABLE users
                ADD CONSTRAINT users_email_key
                UNIQUE (email);

            ALTER TABLE users
                ADD CONSTRAINT users_username_key
                UNIQUE (username);

            ALTER TABLE warehouse_holds
                ADD CONSTRAINT warehouse_holds_order_item_id_key
                UNIQUE (order_item_id);

            ALTER TABLE wishlist
                ADD CONSTRAINT uk_user_product_wishlist
                UNIQUE (user_id, product_id);

        SQL);
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'

            ALTER TABLE wishlist
                DROP CONSTRAINT IF EXISTS uk_user_product_wishlist;

            ALTER TABLE warehouse_holds
                DROP CONSTRAINT IF EXISTS warehouse_holds_order_item_id_key;

            ALTER TABLE users
                DROP CONSTRAINT IF EXISTS users_username_key,
                DROP CONSTRAINT IF EXISTS users_email_key;

            ALTER TABLE shipments
                DROP CONSTRAINT IF EXISTS shipments_claim_code_key;

            ALTER TABLE shipment_items
                DROP CONSTRAINT IF EXISTS shipment_items_order_item_id_key;

            ALTER TABLE roles
                DROP CONSTRAINT IF EXISTS roles_role_name_key;

            ALTER TABLE products
                DROP CONSTRAINT IF EXISTS products_product_code_key;

            ALTER TABLE payments
                DROP CONSTRAINT IF EXISTS payments_order_id_key;

            ALTER TABLE members
                DROP CONSTRAINT IF EXISTS uk_group_stage;

            ALTER TABLE groups
                DROP CONSTRAINT IF EXISTS groups_group_name_key;

            ALTER TABLE eras
                DROP CONSTRAINT IF EXISTS uk_group_era;

            ALTER TABLE consignments
                DROP CONSTRAINT IF EXISTS consignments_product_id_key;

            ALTER TABLE categories
                DROP CONSTRAINT IF EXISTS categories_category_name_key;


            ALTER TABLE wishlist
                DROP CONSTRAINT IF EXISTS wishlist_pkey;

            ALTER TABLE warehouse_holds
                DROP CONSTRAINT IF EXISTS warehouse_holds_pkey;

            ALTER TABLE users
                DROP CONSTRAINT IF EXISTS users_pkey;

            ALTER TABLE suppliers
                DROP CONSTRAINT IF EXISTS suppliers_pkey;

            ALTER TABLE stock_movements
                DROP CONSTRAINT IF EXISTS stock_movements_pkey;

            ALTER TABLE shipments
                DROP CONSTRAINT IF EXISTS shipments_pkey;

            ALTER TABLE shipment_items
                DROP CONSTRAINT IF EXISTS shipment_items_pkey;

            ALTER TABLE seller_profiles
                DROP CONSTRAINT IF EXISTS seller_profiles_pkey;

            ALTER TABLE roles
                DROP CONSTRAINT IF EXISTS roles_pkey;

            ALTER TABLE rewards
                DROP CONSTRAINT IF EXISTS rewards_pkey;

            ALTER TABLE products
                DROP CONSTRAINT IF EXISTS products_pkey;

            ALTER TABLE price_history
                DROP CONSTRAINT IF EXISTS price_history_pkey;

            ALTER TABLE points_ledger
                DROP CONSTRAINT IF EXISTS points_ledger_pkey;

            ALTER TABLE payments
                DROP CONSTRAINT IF EXISTS payments_pkey;

            ALTER TABLE payment_log
                DROP CONSTRAINT IF EXISTS payment_log_pkey;

            ALTER TABLE orders
                DROP CONSTRAINT IF EXISTS orders_pkey;

            ALTER TABLE order_status_log
                DROP CONSTRAINT IF EXISTS order_status_log_pkey;

            ALTER TABLE order_items
                DROP CONSTRAINT IF EXISTS order_items_pkey;

            ALTER TABLE members
                DROP CONSTRAINT IF EXISTS members_pkey;

            ALTER TABLE login_log
                DROP CONSTRAINT IF EXISTS login_log_pkey;

            ALTER TABLE groups
                DROP CONSTRAINT IF EXISTS groups_pkey;

            ALTER TABLE eras
                DROP CONSTRAINT IF EXISTS eras_pkey;

            ALTER TABLE consignments
                DROP CONSTRAINT IF EXISTS consignments_pkey;

            ALTER TABLE consignment_status_log
                DROP CONSTRAINT IF EXISTS consignment_status_log_pkey;

            ALTER TABLE categories
                DROP CONSTRAINT IF EXISTS categories_pkey;

            ALTER TABLE buy_requests
                DROP CONSTRAINT IF EXISTS buy_requests_pkey;

            ALTER TABLE audit_log
                DROP CONSTRAINT IF EXISTS audit_log_pkey;

            ALTER TABLE allowed_consignment_transition
                DROP CONSTRAINT IF EXISTS allowed_consignment_transition_pkey;

        SQL);
    }
};
