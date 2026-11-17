
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'

CREATE OR REPLACE VIEW public.v_catalog AS
SELECT
    p.product_id,
    p.product_code,
    p.product_name,
    g.group_name,
    g.status AS group_status,
    m.stage_name,
    e.era_name,
    c.category_name,
    p.type,
    p.origin_country,
    p.condition_grade,
    p.price,
    p.stock,
    p.image_url,
    p.is_active
FROM public.products p
JOIN public.members m ON m.member_id = p.member_id
JOIN public.eras e ON e.era_id = p.era_id
JOIN public.groups g ON g.group_id = m.group_id
JOIN public.categories c ON c.category_id = p.category_id
WHERE p.is_active = true;


CREATE OR REPLACE VIEW public.v_consigner_settlement AS
SELECT
    cs.consignment_id,
    cs.seller_id,
    u.username,
    p.product_name,
    cs.agreed_price,
    oi.price_at_purchase AS buyer_paid,
    oi.fee_amount,
    (oi.price_at_purchase - oi.fee_amount) AS settlement
FROM public.consignments cs
JOIN public.users u ON u.user_id = cs.seller_id
JOIN public.products p ON p.product_id = cs.product_id
LEFT JOIN public.order_items oi ON oi.consignment_id = cs.consignment_id
WHERE cs.status = ANY (
    ARRAY[
        'sold'::public.consignment_status,
        'settled'::public.consignment_status
    ]
);


CREATE OR REPLACE VIEW public.v_low_stock AS
SELECT
    product_id,
    price,
    stock,
    is_active,
    sold_count
FROM public.products
WHERE COALESCE(is_active, true)
  AND stock <= 5;


CREATE OR REPLACE VIEW public.v_monthly_sales AS
SELECT
    date_trunc('month', o.created_at) AS bulan,
    count(*) AS jumlah_order,
    sum(o.total) AS omzet
FROM public.orders o
JOIN public.payments pm ON pm.order_id = o.order_id
WHERE pm.status = 'paid'::public.payment_status
GROUP BY date_trunc('month', o.created_at);


CREATE OR REPLACE VIEW public.v_order_timeline AS
SELECT
    o.order_id,
    o.status AS status_kini,
    l.old_status,
    l.new_status,
    l.changed_by,
    l.changed_at
FROM public.orders o
LEFT JOIN public.order_status_log l ON l.order_id = o.order_id
ORDER BY o.order_id, l.changed_at;


CREATE OR REPLACE VIEW public.v_shipping_recap AS
SELECT
    city,
    country,
    count(*) AS jumlah_kiriman,
    sum(shipping_cost) AS total_ongkir
FROM public.shipments
GROUP BY city, country;


CREATE OR REPLACE VIEW public.v_supply_recap AS
SELECT
    COALESCE(s.supplier_name, 'Stok Sendiri'::character varying) AS sumber,
    COALESCE(s.country, '-'::character varying) AS negara,
    count(p.product_id) AS jml_produk,
    COALESCE(sum(p.stock), (0)::bigint) AS total_stok
FROM public.products p
LEFT JOIN public.suppliers s ON s.supplier_id = p.supplier_id
GROUP BY s.supplier_id, s.supplier_name, s.country;


CREATE OR REPLACE VIEW public.v_user_points AS
SELECT
    user_id,
    sum(change_amount) AS point_balance
FROM public.points_ledger
GROUP BY user_id;

SQL
        );
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'
DROP VIEW IF EXISTS public.v_user_points;
DROP VIEW IF EXISTS public.v_supply_recap;
DROP VIEW IF EXISTS public.v_shipping_recap;
DROP VIEW IF EXISTS public.v_order_timeline;
DROP VIEW IF EXISTS public.v_monthly_sales;
DROP VIEW IF EXISTS public.v_low_stock;
DROP VIEW IF EXISTS public.v_consigner_settlement;
DROP VIEW IF EXISTS public.v_catalog;
SQL
        );
    }
};
