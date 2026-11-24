-- ============================================
-- HAK AKSES DATABASE LIL POCAS
-- ============================================

-- ============================================
-- 1. GUEST
-- ============================================
GRANT SELECT ON users, roles, products, eras, members, categories
TO lilpocas_guest;

GRANT SELECT ON v_catalog TO lilpocas_guest;

GRANT INSERT ON users TO lilpocas_guest;
GRANT UPDATE (last_login) ON users TO lilpocas_guest;

GRANT USAGE ON SEQUENCE users_user_id_seq
TO lilpocas_guest;


-- ============================================
-- 2. BUYER
-- ============================================
GRANT SELECT ON users, roles, products, eras, members, categories, v_catalog
TO lilpocas_buyer;

GRANT UPDATE (last_login) ON users TO lilpocas_buyer;

GRANT SELECT ON
    consignments,
    orders,
    order_items,
    payments,
    wishlist,
    buy_requests,
    points_ledger,
    rewards,
    shipments,
    shipment_items,
    warehouse_holds,
    v_user_points
TO lilpocas_buyer;

GRANT INSERT ON
    orders,
    order_items,
    payments,
    shipments,
    shipment_items,
    points_ledger,
    buy_requests,
    wishlist
TO lilpocas_buyer;

GRANT UPDATE ON
    payments,
    rewards,
    wishlist,
    warehouse_holds
TO lilpocas_buyer;

GRANT DELETE ON wishlist TO lilpocas_buyer;

GRANT USAGE ON SEQUENCE
    orders_order_id_seq,
    order_items_order_item_id_seq,
    payments_payment_id_seq,
    shipments_shipment_id_seq,
    shipment_items_shipment_item_id_seq,
    points_ledger_ledger_id_seq,
    buy_requests_buy_request_id_seq,
    wishlist_wishlist_id_seq
TO lilpocas_buyer;


-- ============================================
-- 3. SELLER
-- ============================================
GRANT SELECT ON users, roles, products, eras, members, categories, v_catalog
TO lilpocas_seller;

GRANT UPDATE (last_login) ON users TO lilpocas_seller;

GRANT SELECT ON
    consignments,
    orders,
    order_items,
    payments,
    wishlist,
    buy_requests,
    points_ledger,
    rewards,
    shipments,
    shipment_items,
    warehouse_holds,
    v_user_points,
    consignment_inspections
TO lilpocas_seller;

GRANT INSERT ON
    orders,
    order_items,
    payments,
    shipments,
    shipment_items,
    points_ledger,
    buy_requests,
    wishlist
TO lilpocas_seller;

GRANT UPDATE ON
    payments,
    rewards,
    wishlist,
    warehouse_holds
TO lilpocas_seller;

GRANT DELETE ON wishlist TO lilpocas_seller;

GRANT USAGE ON SEQUENCE
    orders_order_id_seq,
    order_items_order_item_id_seq,
    payments_payment_id_seq,
    shipments_shipment_id_seq,
    shipment_items_shipment_item_id_seq,
    points_ledger_ledger_id_seq,
    buy_requests_buy_request_id_seq,
    wishlist_wishlist_id_seq
TO lilpocas_seller;

GRANT INSERT, UPDATE, DELETE ON
    products,
    consignments
TO lilpocas_seller;

GRANT USAGE ON SEQUENCE
    products_product_id_seq,
    consignments_consignment_id_seq
TO lilpocas_seller;

-- seller boleh membaca rekening sendiri (dipakai halaman Uang seller)
GRANT SELECT (user_id, bank_name, bank_account_no) ON seller_profiles TO lilpocas_seller;


-- ============================================
-- 4. WAREHOUSE
-- ============================================
GRANT SELECT ON
    consignments,
    products,
    shipments,
    shipment_items,
    warehouse_holds,
    users,
    roles,
    orders,
    order_items,
    members,
    eras,
    categories,
    consignment_inspections
TO lilpocas_warehouse;

GRANT UPDATE ON
    consignments,
    products,
    shipments,
    warehouse_holds
TO lilpocas_warehouse;

GRANT UPDATE (last_login) ON users
TO lilpocas_warehouse;


-- ============================================
-- 5. ADMIN
-- ============================================
GRANT SELECT ON
    users,
    roles,
    products,
    eras,
    members,
    categories,
    v_catalog,
    v_consigner_settlement,
    v_low_stock,
    v_monthly_sales,
    v_order_timeline,
    v_shipping_recap,
    v_supply_recap,
    v_user_points,
    payments,
    orders,
    order_items,
    consignments,
    buy_requests,
    seller_profiles,
    consignment_inspections
TO lilpocas_admin;

GRANT INSERT ON products TO lilpocas_admin;

GRANT UPDATE ON
    payments,
    orders,
    consignments,
    products
TO lilpocas_admin;

GRANT DELETE ON products TO lilpocas_admin;

GRANT UPDATE (last_login) ON users
TO lilpocas_admin;

GRANT USAGE ON SEQUENCE products_product_id_seq
TO lilpocas_admin;


-- ============================================
-- SELESAI
-- ============================================