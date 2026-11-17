
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'

            ALTER TABLE buy_requests
                ADD CONSTRAINT fk_buy_requests_era
                FOREIGN KEY (era_id) REFERENCES eras (era_id);

            ALTER TABLE buy_requests
                ADD CONSTRAINT fk_buy_requests_member
                FOREIGN KEY (member_id) REFERENCES members (member_id);

            ALTER TABLE buy_requests
                ADD CONSTRAINT fk_buy_requests_user
                FOREIGN KEY (user_id) REFERENCES users (user_id);

            ALTER TABLE consignments
                ADD CONSTRAINT fk_consignments_approved_by
                FOREIGN KEY (approved_by) REFERENCES users (user_id);

            ALTER TABLE consignments
                ADD CONSTRAINT fk_consignments_product
                FOREIGN KEY (product_id) REFERENCES products (product_id);

            ALTER TABLE consignments
                ADD CONSTRAINT fk_consignments_seller
                FOREIGN KEY (seller_id) REFERENCES users (user_id);

            ALTER TABLE eras
                ADD CONSTRAINT fk_eras_group
                FOREIGN KEY (group_id) REFERENCES groups (group_id);

            ALTER TABLE members
                ADD CONSTRAINT fk_members_group
                FOREIGN KEY (group_id) REFERENCES groups (group_id);

            ALTER TABLE order_items
                ADD CONSTRAINT fk_order_items_consignment
                FOREIGN KEY (consignment_id) REFERENCES consignments (consignment_id);

            ALTER TABLE order_items
                ADD CONSTRAINT fk_order_items_order
                FOREIGN KEY (order_id) REFERENCES orders (order_id);

            ALTER TABLE order_items
                ADD CONSTRAINT fk_order_items_product
                FOREIGN KEY (product_id) REFERENCES products (product_id);

            ALTER TABLE orders
                ADD CONSTRAINT fk_orders_user
                FOREIGN KEY (user_id) REFERENCES users (user_id);

            ALTER TABLE payments
                ADD CONSTRAINT fk_payments_order
                FOREIGN KEY (order_id) REFERENCES orders (order_id);

            ALTER TABLE payments
                ADD CONSTRAINT fk_payments_verified_by
                FOREIGN KEY (verified_by) REFERENCES users (user_id);

            ALTER TABLE points_ledger
                ADD CONSTRAINT fk_points_ledger_order
                FOREIGN KEY (order_id) REFERENCES orders (order_id);

            ALTER TABLE points_ledger
                ADD CONSTRAINT fk_points_ledger_reward
                FOREIGN KEY (reward_id) REFERENCES rewards (reward_id);

            ALTER TABLE points_ledger
                ADD CONSTRAINT fk_points_ledger_user
                FOREIGN KEY (user_id) REFERENCES users (user_id);

            ALTER TABLE products
                ADD CONSTRAINT fk_products_category
                FOREIGN KEY (category_id) REFERENCES categories (category_id);

            ALTER TABLE products
                ADD CONSTRAINT fk_products_era
                FOREIGN KEY (era_id) REFERENCES eras (era_id);

            ALTER TABLE products
                ADD CONSTRAINT fk_products_member
                FOREIGN KEY (member_id) REFERENCES members (member_id);

            ALTER TABLE products
                ADD CONSTRAINT fk_products_supplier
                FOREIGN KEY (supplier_id) REFERENCES suppliers (supplier_id);

            ALTER TABLE seller_profiles
                ADD CONSTRAINT fk_seller_profiles_user
                FOREIGN KEY (user_id) REFERENCES users (user_id);

            ALTER TABLE shipment_items
                ADD CONSTRAINT fk_shipment_items_order_item
                FOREIGN KEY (order_item_id) REFERENCES order_items (order_item_id);

            ALTER TABLE shipment_items
                ADD CONSTRAINT fk_shipment_items_shipment
                FOREIGN KEY (shipment_id) REFERENCES shipments (shipment_id);

            ALTER TABLE shipments
                ADD CONSTRAINT fk_shipments_reward
                FOREIGN KEY (reward_id) REFERENCES rewards (reward_id);

            ALTER TABLE shipments
                ADD CONSTRAINT fk_shipments_shipped_by
                FOREIGN KEY (shipped_by) REFERENCES users (user_id);

            ALTER TABLE shipments
                ADD CONSTRAINT fk_shipments_user
                FOREIGN KEY (user_id) REFERENCES users (user_id);

            ALTER TABLE stock_movements
                ADD CONSTRAINT fk_stock_movements_product
                FOREIGN KEY (product_id) REFERENCES products (product_id);

            ALTER TABLE stock_movements
                ADD CONSTRAINT fk_stock_movements_user
                FOREIGN KEY (user_id) REFERENCES users (user_id);

            ALTER TABLE users
                ADD CONSTRAINT fk_users_role
                FOREIGN KEY (role_id) REFERENCES roles (role_id);

            ALTER TABLE warehouse_holds
                ADD CONSTRAINT fk_warehouse_holds_order_item
                FOREIGN KEY (order_item_id) REFERENCES order_items (order_item_id);

            ALTER TABLE warehouse_holds
                ADD CONSTRAINT fk_warehouse_holds_received_by
                FOREIGN KEY (received_by) REFERENCES users (user_id);

            ALTER TABLE wishlist
                ADD CONSTRAINT fk_wishlist_product
                FOREIGN KEY (product_id) REFERENCES products (product_id);

            ALTER TABLE wishlist
                ADD CONSTRAINT fk_wishlist_user
                FOREIGN KEY (user_id) REFERENCES users (user_id);

        SQL);
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'

            ALTER TABLE wishlist
                DROP CONSTRAINT IF EXISTS fk_wishlist_user,
                DROP CONSTRAINT IF EXISTS fk_wishlist_product;

            ALTER TABLE warehouse_holds
                DROP CONSTRAINT IF EXISTS fk_warehouse_holds_received_by,
                DROP CONSTRAINT IF EXISTS fk_warehouse_holds_order_item;

            ALTER TABLE users
                DROP CONSTRAINT IF EXISTS fk_users_role;

            ALTER TABLE stock_movements
                DROP CONSTRAINT IF EXISTS fk_stock_movements_user,
                DROP CONSTRAINT IF EXISTS fk_stock_movements_product;

            ALTER TABLE shipments
                DROP CONSTRAINT IF EXISTS fk_shipments_user,
                DROP CONSTRAINT IF EXISTS fk_shipments_shipped_by,
                DROP CONSTRAINT IF EXISTS fk_shipments_reward;

            ALTER TABLE shipment_items
                DROP CONSTRAINT IF EXISTS fk_shipment_items_shipment,
                DROP CONSTRAINT IF EXISTS fk_shipment_items_order_item;

            ALTER TABLE seller_profiles
                DROP CONSTRAINT IF EXISTS fk_seller_profiles_user;

            ALTER TABLE products
                DROP CONSTRAINT IF EXISTS fk_products_supplier,
                DROP CONSTRAINT IF EXISTS fk_products_member,
                DROP CONSTRAINT IF EXISTS fk_products_era,
                DROP CONSTRAINT IF EXISTS fk_products_category;

            ALTER TABLE points_ledger
                DROP CONSTRAINT IF EXISTS fk_points_ledger_user,
                DROP CONSTRAINT IF EXISTS fk_points_ledger_reward,
                DROP CONSTRAINT IF EXISTS fk_points_ledger_order;

            ALTER TABLE payments
                DROP CONSTRAINT IF EXISTS fk_payments_verified_by,
                DROP CONSTRAINT IF EXISTS fk_payments_order;

            ALTER TABLE orders
                DROP CONSTRAINT IF EXISTS fk_orders_user;

            ALTER TABLE order_items
                DROP CONSTRAINT IF EXISTS fk_order_items_product,
                DROP CONSTRAINT IF EXISTS fk_order_items_order,
                DROP CONSTRAINT IF EXISTS fk_order_items_consignment;

            ALTER TABLE members
                DROP CONSTRAINT IF EXISTS fk_members_group;

            ALTER TABLE eras
                DROP CONSTRAINT IF EXISTS fk_eras_group;

            ALTER TABLE consignments
                DROP CONSTRAINT IF EXISTS fk_consignments_seller,
                DROP CONSTRAINT IF EXISTS fk_consignments_product,
                DROP CONSTRAINT IF EXISTS fk_consignments_approved_by;

            ALTER TABLE buy_requests
                DROP CONSTRAINT IF EXISTS fk_buy_requests_user,
                DROP CONSTRAINT IF EXISTS fk_buy_requests_member,
                DROP CONSTRAINT IF EXISTS fk_buy_requests_era;

        SQL);
    }
};
