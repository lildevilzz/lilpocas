
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'

CREATE OR REPLACE PROCEDURE public.sp_cancel_order(
    IN p_order_id integer,
    IN p_note character varying DEFAULT NULL::character varying
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_status varchar(30);
    v_item integer;
BEGIN
    SELECT status INTO v_status
    FROM orders
    WHERE order_id = p_order_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'order % tidak ditemukan', p_order_id;
    END IF;

    IF v_status <> 'pending' THEN
        RAISE EXCEPTION 'order % berstatus % — hanya order pending yang bisa dibatalkan',
            p_order_id, v_status;
    END IF;

    v_item := public.fn_restore_order_stock(p_order_id);

    UPDATE warehouse_holds
    SET status = 'released'
    WHERE order_item_id IN (
        SELECT order_item_id
        FROM order_items
        WHERE order_id = p_order_id
    );

    UPDATE payments
    SET status = 'failed'
    WHERE order_id = p_order_id
      AND status IN ('pending', 'verifying');

    UPDATE orders
    SET status = 'cancelled'
    WHERE order_id = p_order_id;

    RAISE NOTICE 'order % dibatalkan (% item), stok dikembalikan',
        p_order_id, v_item;
END;
$$;


CREATE OR REPLACE PROCEDURE public.sp_deliver_shipment(
    IN p_shipment_id integer,
    IN p_user_id integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_role text;
BEGIN
    SELECT r.role_name INTO v_role
    FROM users u
    JOIN roles r ON r.role_id = u.role_id
    WHERE u.user_id = p_user_id;

    IF v_role IS NULL OR v_role NOT IN ('warehouse', 'admin') THEN
        RAISE EXCEPTION 'hanya gudang atau admin yang boleh menandai sampai';
    END IF;

    UPDATE shipments
    SET status = 'delivered'
    WHERE shipment_id = p_shipment_id
      AND status = 'shipped';

    IF NOT FOUND THEN
        RAISE EXCEPTION 'kiriman % tidak ada atau belum berstatus dikirim',
            p_shipment_id;
    END IF;

    RAISE NOTICE 'kiriman % sampai', p_shipment_id;
END;
$$;


CREATE OR REPLACE PROCEDURE public.sp_expire_unpaid_orders()
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    r RECORD;
    v_n integer := 0;
BEGIN
    FOR r IN
        SELECT order_id
        FROM orders
        WHERE status = 'pending'
          AND created_at < now() - interval '2 hours'
          AND NOT EXISTS (
              SELECT 1
              FROM payments p
              WHERE p.order_id = orders.order_id
                AND p.status = 'verifying'
          )
        FOR UPDATE
    LOOP
        PERFORM public.fn_restore_order_stock(r.order_id);

        UPDATE payments
        SET status = 'failed'
        WHERE order_id = r.order_id
          AND status IN ('pending', 'verifying');

        UPDATE orders
        SET status = 'cancelled'
        WHERE order_id = r.order_id;

        v_n := v_n + 1;
    END LOOP;

    RAISE NOTICE 'sp_expire_unpaid_orders: % order kedaluwarsa dibatalkan',
        v_n;
END;
$$;


CREATE OR REPLACE PROCEDURE public.sp_pack_shipment(
    IN p_shipment_id integer,
    IN p_user_id integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_role text;
BEGIN
    SELECT r.role_name INTO v_role
    FROM users u
    JOIN roles r ON r.role_id = u.role_id
    WHERE u.user_id = p_user_id;

    IF v_role IS NULL OR v_role NOT IN ('warehouse', 'admin') THEN
        RAISE EXCEPTION 'hanya gudang atau admin yang boleh packing';
    END IF;

    UPDATE shipments
    SET status = 'packing'
    WHERE shipment_id = p_shipment_id
      AND status = 'requested';

    IF NOT FOUND THEN
        RAISE EXCEPTION 'kiriman % tidak ada atau tidak sedang menunggu packing',
            p_shipment_id;
    END IF;

    RAISE NOTICE 'kiriman % mulai dipacking', p_shipment_id;
END;
$$;


CREATE OR REPLACE PROCEDURE public.sp_redeem_points(
    IN p_user_id integer,
    IN p_reward_id integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_stock integer;
    v_cost numeric;
    v_balance numeric;
BEGIN
    SELECT stock INTO v_stock
    FROM rewards
    WHERE reward_id = p_reward_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'reward % tidak ditemukan', p_reward_id;
    END IF;

    IF v_stock < 1 THEN
        RAISE EXCEPTION 'stok reward habis';
    END IF;

    SELECT points_cost INTO v_cost
    FROM rewards
    WHERE reward_id = p_reward_id;

    v_balance := public.fn_user_point_balance(p_user_id);

    IF v_balance < v_cost THEN
        RAISE EXCEPTION 'poin tidak cukup (saldo %, butuh %)',
            v_balance, v_cost;
    END IF;

    INSERT INTO points_ledger (
        user_id,
        reward_id,
        change_amount,
        type
    )
    VALUES (
        p_user_id,
        p_reward_id,
        -v_cost::int,
        'redeem'
    );

    UPDATE rewards
    SET stock = stock - 1
    WHERE reward_id = p_reward_id;

    RAISE NOTICE 'redeem sukses: user % mendapat reward % (-% poin)',
        p_user_id, p_reward_id, v_cost;
END;
$$;


CREATE OR REPLACE PROCEDURE public.sp_ship_shipment(
    IN p_shipment_id integer,
    IN p_user_id integer,
    IN p_tracking character varying,
    IN p_carrier character varying,
    IN p_shopee_ref character varying DEFAULT NULL::character varying
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_role text;
    v_chan text;
    v_status text;
BEGIN
    SELECT r.role_name INTO v_role
    FROM users u
    JOIN roles r ON r.role_id = u.role_id
    WHERE u.user_id = p_user_id;

    IF v_role IS NULL OR v_role NOT IN ('warehouse', 'admin') THEN
        RAISE EXCEPTION 'hanya gudang atau admin yang boleh mengirim';
    END IF;

    IF p_tracking IS NULL OR length(p_tracking) < 5 THEN
        RAISE EXCEPTION 'nomor resi minimal 5 karakter';
    END IF;

    IF p_carrier IS NULL OR btrim(p_carrier) = '' THEN
        RAISE EXCEPTION 'kurir wajib diisi';
    END IF;

    SELECT channel, status::text
    INTO v_chan, v_status
    FROM shipments
    WHERE shipment_id = p_shipment_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'kiriman % tidak ditemukan', p_shipment_id;
    END IF;

    IF v_status <> 'packing' THEN
        RAISE EXCEPTION 'kiriman % berstatus % — harus selesai dipacking dulu',
            p_shipment_id, v_status;
    END IF;

    IF v_chan = 'shopee'
       AND (p_shopee_ref IS NULL OR btrim(p_shopee_ref) = '') THEN
        RAISE EXCEPTION 'nomor pesanan Shopee wajib diisi untuk kiriman Shopee';
    END IF;

    UPDATE shipments
    SET status = 'shipped',
        tracking_number = p_tracking,
        carrier = p_carrier,
        shopee_order_ref = CASE
            WHEN v_chan = 'shopee' THEN p_shopee_ref
            ELSE NULL
        END,
        shipped_by = p_user_id,
        shipped_at = now()
    WHERE shipment_id = p_shipment_id;

    UPDATE warehouse_holds
    SET status = 'shipped'
    WHERE order_item_id IN (
        SELECT order_item_id
        FROM shipment_items
        WHERE shipment_id = p_shipment_id
    );

    RAISE NOTICE 'kiriman % dikirim (resi %)',
        p_shipment_id, p_tracking;
END;
$$;


CREATE OR REPLACE PROCEDURE public.sp_submit_payment_proof(
    IN p_order_id integer,
    IN p_user_id integer,
    IN p_proof_url character varying,
    IN p_method character varying DEFAULT 'qris_mock'::character varying
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_owner integer;
    v_ostatus text;
    v_total numeric;
    v_pid integer;
    v_pstatus text;
BEGIN
    SELECT user_id, status::text, total
    INTO v_owner, v_ostatus, v_total
    FROM orders
    WHERE order_id = p_order_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'order % tidak ditemukan', p_order_id;
    END IF;

    IF v_owner <> p_user_id THEN
        RAISE EXCEPTION 'order % bukan milik user %',
            p_order_id, p_user_id;
    END IF;

    IF v_ostatus <> 'pending' THEN
        RAISE EXCEPTION 'order % berstatus % — bukti hanya bisa dikirim untuk order pending',
            p_order_id, v_ostatus;
    END IF;

    IF p_proof_url IS NULL
       OR p_proof_url NOT LIKE 'uploads/payments/%' THEN
        RAISE EXCEPTION 'bukti bayar tidak valid (harus diawali uploads/payments/)';
    END IF;

    SELECT payment_id, status::text
    INTO v_pid, v_pstatus
    FROM payments
    WHERE order_id = p_order_id
    FOR UPDATE;

    IF NOT FOUND THEN
        INSERT INTO payments (
            order_id,
            amount,
            method,
            status,
            proof_url
        )
        VALUES (
            p_order_id,
            v_total,
            p_method::public.payment_method,
            'verifying',
            p_proof_url
        );

    ELSIF v_pstatus IN ('pending', 'failed') THEN
        -- Failed berarti ditolak admin, buyer boleh mengirim ulang.
        UPDATE payments
        SET proof_url = p_proof_url,
            method = p_method::public.payment_method,
            status = 'verifying',
            verified_by = NULL,
            verified_at = NULL
        WHERE payment_id = v_pid;

    ELSE
        RAISE EXCEPTION 'pembayaran order % berstatus % — tidak bisa kirim bukti',
            p_order_id, v_pstatus;
    END IF;

    RAISE NOTICE 'bukti bayar order % diterima, menunggu verifikasi admin',
        p_order_id;
END;
$$;


CREATE OR REPLACE PROCEDURE public.sp_update_product_price(
    IN p_product_id integer,
    IN p_new_price numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
    IF p_new_price IS NULL OR p_new_price < 0 THEN
        RAISE EXCEPTION 'harga baru tidak valid';
    END IF;

    UPDATE products
    SET price = p_new_price
    WHERE product_id = p_product_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'produk % tidak ditemukan', p_product_id;
    END IF;

    RAISE NOTICE 'harga produk % -> % (tercatat di price_history)',
        p_product_id, p_new_price;
END;
$$;


CREATE OR REPLACE PROCEDURE public.sp_verify_payment(
    IN p_payment_id integer,
    IN p_admin_id integer,
    IN p_approve boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_role text;
    v_oid integer;
    v_pstatus text;
    v_amount numeric;
    v_ostatus text;
    v_total numeric;
BEGIN
    SELECT r.role_name INTO v_role
    FROM users u
    JOIN roles r ON r.role_id = u.role_id
    WHERE u.user_id = p_admin_id;

    IF v_role IS DISTINCT FROM 'admin' THEN
        RAISE EXCEPTION 'hanya admin yang boleh memverifikasi pembayaran';
    END IF;

    SELECT order_id, status::text, amount
    INTO v_oid, v_pstatus, v_amount
    FROM payments
    WHERE payment_id = p_payment_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'pembayaran % tidak ditemukan', p_payment_id;
    END IF;

    IF v_pstatus <> 'verifying' THEN
        RAISE EXCEPTION 'pembayaran % berstatus % — hanya yang verifying bisa diverifikasi',
            p_payment_id, v_pstatus;
    END IF;

    SELECT status::text, total
    INTO v_ostatus, v_total
    FROM orders
    WHERE order_id = v_oid
    FOR UPDATE;

    IF v_ostatus <> 'pending' THEN
        RAISE EXCEPTION 'order % berstatus % — tidak bisa diverifikasi',
            v_oid, v_ostatus;
    END IF;

    IF p_approve THEN
        IF v_amount <> v_total THEN
            RAISE EXCEPTION 'nominal pembayaran (%) tidak sama dengan total order (%)',
                v_amount, v_total;
        END IF;

        UPDATE payments
        SET status = 'paid',
            verified_by = p_admin_id,
            verified_at = now(),
            paid_at = now()
        WHERE payment_id = p_payment_id;

        UPDATE orders
        SET status = 'paid'
        WHERE order_id = v_oid;

        -- Barang konsinyasi yang laku langsung settled.
        UPDATE consignments
        SET status = 'settled',
            settled_at = now()
        WHERE status = 'awaiting_ship'
          AND consignment_id IN (
              SELECT consignment_id
              FROM order_items
              WHERE order_id = v_oid
                AND consignment_id IS NOT NULL
          );

        RAISE NOTICE 'pembayaran % di-ACC, order % lunas',
            p_payment_id, v_oid;

    ELSE
        UPDATE payments
        SET status = 'failed',
            verified_by = p_admin_id,
            verified_at = now()
        WHERE payment_id = p_payment_id;

        RAISE NOTICE 'pembayaran % ditolak, order % tetap pending',
            p_payment_id, v_oid;
    END IF;
END;
$$;

SQL
        );
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'
DROP PROCEDURE IF EXISTS public.sp_verify_payment(integer, integer, boolean);
DROP PROCEDURE IF EXISTS public.sp_update_product_price(integer, numeric);
DROP PROCEDURE IF EXISTS public.sp_submit_payment_proof(integer, integer, character varying, character varying);
DROP PROCEDURE IF EXISTS public.sp_ship_shipment(integer, integer, character varying, character varying, character varying);
DROP PROCEDURE IF EXISTS public.sp_redeem_points(integer, integer);
DROP PROCEDURE IF EXISTS public.sp_pack_shipment(integer, integer);
DROP PROCEDURE IF EXISTS public.sp_expire_unpaid_orders();
DROP PROCEDURE IF EXISTS public.sp_deliver_shipment(integer, integer);
DROP PROCEDURE IF EXISTS public.sp_cancel_order(integer, character varying);
SQL
        );
    }
};
