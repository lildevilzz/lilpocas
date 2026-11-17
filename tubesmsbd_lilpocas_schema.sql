--
-- PostgreSQL database dump
--

\restrict NXNWpKJMNdVNoi8aS995er4ShcfSeNmOppfUz9hdoEuS0Ms6RouU7XbTh2BepVe

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: buy_request_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.buy_request_status AS ENUM (
    'open',
    'fulfilled',
    'closed'
);


--
-- Name: condition_grade; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.condition_grade AS ENUM (
    'sealed',
    'mint',
    'near_mint',
    'very_good',
    'good'
);


--
-- Name: consignment_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.consignment_status AS ENUM (
    'pending',
    'approved',
    'rejected',
    'awaiting_ship',
    'in_transit',
    'listed',
    'sold',
    'settled'
);


--
-- Name: movement_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.movement_type AS ENUM (
    'in',
    'out',
    'adjustment',
    'cancel_restore'
);


--
-- Name: order_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.order_status AS ENUM (
    'pending',
    'paid',
    'packed',
    'shipped',
    'completed',
    'cancelled'
);


--
-- Name: origin_country; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.origin_country AS ENUM (
    'KR',
    'JP',
    'CN',
    'WEST',
    'ID'
);


--
-- Name: payment_method; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_method AS ENUM (
    'mock_transfer',
    'qris_mock',
    'qris'
);


--
-- Name: payment_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_status AS ENUM (
    'pending',
    'paid',
    'failed',
    'verifying'
);


--
-- Name: point_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.point_type AS ENUM (
    'earn',
    'redeem'
);


--
-- Name: product_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.product_type AS ENUM (
    'official',
    'unofficial'
);


--
-- Name: shipment_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.shipment_status AS ENUM (
    'requested',
    'packing',
    'shipped',
    'delivered'
);


--
-- Name: warehouse_hold_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.warehouse_hold_status AS ENUM (
    'held',
    'released',
    'shipped',
    'cancelled'
);


--
-- Name: fn_audit_row(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_audit_row() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_row jsonb; v_id text;
BEGIN
  IF TG_OP = 'DELETE' THEN v_row := to_jsonb(OLD); ELSE v_row := to_jsonb(NEW); END IF;
  v_id := COALESCE(v_row->>'product_id', v_row->>'user_id', v_row->>'order_id',
                   v_row->>'consignment_id', v_row->>'reward_id');
  INSERT INTO audit_log (table_name, operation, row_id, row_data)
    VALUES (TG_TABLE_NAME, TG_OP, v_id, v_row);
  RETURN COALESCE(NEW, OLD);
END $$;


--
-- Name: fn_bump_sold_count(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_bump_sold_count() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  UPDATE products SET sold_count = sold_count + NEW.qty
    WHERE product_id = NEW.product_id;
  RETURN NULL;
END $$;


--
-- Name: fn_guard_consignment_transition(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_guard_consignment_transition() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  -- [FIX] OLD.status/NEW.status di-cast ::text (kolom aslinya enum)
  IF NOT EXISTS (SELECT 1 FROM allowed_consignment_transition t
                 WHERE t.from_status = OLD.status::text
                   AND t.to_status   = NEW.status::text) THEN
    RAISE EXCEPTION 'transisi konsinyasa % -> % tidak diizinkan (tambah baris di allowed_consignment_transition)',
      OLD.status, NEW.status;
  END IF;
  RETURN NEW;
END $$;


--
-- Name: fn_guard_delete_product(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_guard_delete_product() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = OLD.product_id) THEN
    RAISE EXCEPTION 'produk pernah dibeli â€” jangan dihapus, pakai is_active = false';
  END IF;
  RETURN OLD;
END $$;


--
-- Name: fn_guard_order_item(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_guard_order_item() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_stock integer; v_active boolean; v_needed integer;
BEGIN
  IF NEW.qty IS NULL OR NEW.qty <= 0 THEN
    RAISE EXCEPTION 'qty pembelian harus lebih dari 0';
  END IF;
  SELECT stock, is_active INTO v_stock, v_active
    FROM products WHERE product_id = NEW.product_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'produk % tidak ditemukan', NEW.product_id;
  END IF;
  IF COALESCE(v_active, true) = false THEN
    RAISE EXCEPTION 'produk sedang tidak aktif';
  END IF;
  IF TG_OP = 'UPDATE' THEN v_needed := NEW.qty - OLD.qty; ELSE v_needed := NEW.qty; END IF;
  IF v_needed > v_stock THEN
    RAISE EXCEPTION 'stok tidak cukup (sisa %, diminta %)', v_stock, v_needed;
  END IF;
  RETURN NEW;
END $$;


--
-- Name: fn_guard_order_items_locked(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_guard_order_items_locked() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_status varchar(30); v_oid integer;
BEGIN
  v_oid := COALESCE(NEW.order_id, OLD.order_id);
  SELECT status INTO v_status FROM orders WHERE order_id = v_oid;
  IF v_status IN ('paid','shipped','completed') THEN
    RAISE EXCEPTION 'order % berstatus % â€” item tidak boleh %',
      v_oid, v_status,
      CASE WHEN TG_OP = 'DELETE' THEN 'dihapus' ELSE 'diubah' END;
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;


--
-- Name: fn_guard_payment_amount(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_guard_payment_amount() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NEW.amount IS NOT NULL AND NEW.amount <= 0 THEN
    RAISE EXCEPTION 'nominal pembayaran tidak boleh <= 0';
  END IF;
  RETURN NEW;
END $$;


--
-- Name: fn_guard_price_positive(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_guard_price_positive() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  RAISE EXCEPTION 'harga produk tidak boleh negatif';
END $$;


--
-- Name: fn_guard_username(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_guard_username() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NEW.username IS NULL THEN
    RAISE EXCEPTION 'username wajib diisi';
  END IF;
  NEW.username := btrim(NEW.username);
  IF NEW.username = '' THEN
    RAISE EXCEPTION 'username wajib diisi';
  END IF;
  RETURN NEW;
END $$;


--
-- Name: fn_guard_wishlist_dup(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_guard_wishlist_dup() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM wishlist w
             WHERE w.user_id = NEW.user_id AND w.product_id = NEW.product_id) THEN
    RAISE NOTICE 'produk sudah ada di wishlist, baris duplikat dilewati';
    RETURN NULL;
  END IF;
  RETURN NEW;
END $$;


--
-- Name: fn_log_consignment_status(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_log_consignment_status() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO consignment_status_log (consignment_id, old_status, new_status)
      VALUES (OLD.consignment_id, OLD.status, NEW.status);
  END IF;
  RETURN NEW;
END $$;


--
-- Name: fn_log_login(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_log_login() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  INSERT INTO login_log (user_id, login_at) VALUES (NEW.user_id, NEW.last_login);
  RETURN NEW;
END $$;


--
-- Name: fn_log_order_status(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_log_order_status() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO order_status_log (order_id, old_status, new_status)
      VALUES (OLD.order_id, OLD.status, NEW.status);
  END IF;
  RETURN NEW;
END $$;


--
-- Name: fn_log_payment(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_log_payment() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  INSERT INTO payment_log (payment_id, order_id, old_status, new_status, amount)
    VALUES (NEW.payment_id, NEW.order_id,
            CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE OLD.status END,
            NEW.status, NEW.amount);
  RETURN NEW;
END $$;


--
-- Name: fn_log_price_history(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_log_price_history() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  INSERT INTO price_history (product_id, old_price, new_price)
    VALUES (OLD.product_id, OLD.price, NEW.price);
  RETURN NEW;
END $$;


--
-- Name: fn_order_total(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_order_total(p_order_id integer) RETURNS numeric
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $_$
DECLARE v_col text; v_total numeric;
BEGIN
  v_col := public.fn_pick_col('order_items', ARRAY['price_at_purchase','price','harga','unit_price']);
  EXECUTE format('SELECT COALESCE(SUM(qty * %I),0) FROM order_items WHERE order_id = $1', v_col)
    INTO v_total USING p_order_id;
  RETURN v_total;
END $_$;


--
-- Name: fn_payment_paid(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_payment_paid() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN

    IF NEW.status = 'paid'
       AND OLD.status IS DISTINCT FROM 'paid'
    THEN

        -- Tambah poin
        INSERT INTO points_ledger
            (user_id, order_id, change_amount, type)
        SELECT
            o.user_id,
            o.order_id,
            FLOOR(o.subtotal / 1000)::int,
            'earn'
        FROM orders o
        WHERE o.order_id = NEW.order_id;


        -- Masukkan barang ke warehouse hold
        INSERT INTO warehouse_holds
            (order_item_id, qty, status, received_by)
        SELECT
            oi.order_item_id,
            oi.qty,
            'held',
            NEW.verified_by
        FROM order_items oi
        WHERE oi.order_id = NEW.order_id
          AND oi.consignment_id IS NULL
        ON CONFLICT (order_item_id) DO NOTHING;


        -- Update status konsinyasi
        UPDATE consignments cs
        SET status = 'awaiting_ship'
        WHERE cs.consignment_id IN
        (
            SELECT oi.consignment_id
            FROM order_items oi
            WHERE oi.order_id = NEW.order_id
              AND oi.consignment_id IS NOT NULL
        );

    END IF;

    RETURN NEW;

END
$$;


--
-- Name: fn_pick_col(text, text[]); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_pick_col(p_table text, p_candidates text[]) RETURNS text
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_col text;
BEGIN
  SELECT column_name INTO v_col
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name   = p_table
    AND column_name  = ANY (p_candidates)
  ORDER BY array_position(p_candidates, column_name)
  LIMIT 1;
  IF v_col IS NULL THEN
    RAISE EXCEPTION 'kolom untuk % tidak ketemu, cek kandidat: %', p_table, p_candidates;
  END IF;
  RETURN v_col;
END $$;


--
-- Name: fn_recalc_order_total(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_recalc_order_total() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_oid integer;
BEGIN
  v_oid := COALESCE(NEW.order_id, OLD.order_id);
  UPDATE orders SET total = public.fn_order_total(v_oid) + shipping_cost WHERE order_id = v_oid; -- [FIX] + ongkir
  RETURN NULL;
END $$;


--
-- Name: fn_redeem_guard(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_redeem_guard() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
    bal INT;
BEGIN

    IF NEW.type = 'redeem' THEN

        SELECT COALESCE(SUM(change_amount), 0)
        INTO bal
        FROM points_ledger
        WHERE user_id = NEW.user_id;

        IF bal + NEW.change_amount < 0 THEN
            RAISE EXCEPTION
                'Saldo poin tidak cukup (saldo: %)',
                bal;
        END IF;

    END IF;

    RETURN NEW;

END
$$;


--
-- Name: fn_restore_order_stock(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_restore_order_stock(p_order_id integer) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE r RECORD; v_n integer := 0;
BEGIN
  FOR r IN SELECT product_id, qty FROM order_items WHERE order_id = p_order_id LOOP
    UPDATE products SET stock = stock + r.qty, sold_count = GREATEST(sold_count - r.qty, 0) WHERE product_id = r.product_id;
    -- [FIX] kolom asli: change_type, reference_note; user_id wajib (NOT NULL)
    INSERT INTO stock_movements (product_id, user_id, change_type, qty, reference_note)
      SELECT r.product_id, o.user_id, 'cancel_restore', r.qty,
             'restore stok order ' || p_order_id
      FROM orders o WHERE o.order_id = p_order_id;
    v_n := v_n + 1;
  END LOOP;
  RETURN v_n;
END $$;


--
-- Name: fn_stock_out(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_stock_out() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN

    UPDATE products
    SET stock = stock - NEW.qty
    WHERE product_id = NEW.product_id;

    INSERT INTO stock_movements
        (product_id, user_id, change_type, qty, reference_note)
    SELECT
        NEW.product_id,
        o.user_id,
        'out',
        NEW.qty,
        'order #' || NEW.order_id
    FROM orders o
    WHERE o.order_id = NEW.order_id;

    RETURN NEW;

END
$$;


--
-- Name: fn_touch_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_touch_updated_at() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END $$;


--
-- Name: fn_user_point_balance(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_user_point_balance(p_user_id integer) RETURNS numeric
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  -- [FIX] DB asli: kolom change_amount bertanda (earn +, redeem -), kolom tipe bernama "type"
  SELECT COALESCE(SUM(change_amount),0) FROM points_ledger WHERE user_id = p_user_id;
$$;


--
-- Name: sp_cancel_order(integer, character varying); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.sp_cancel_order(IN p_order_id integer, IN p_note character varying DEFAULT NULL::character varying)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_status varchar(30); v_item integer;
BEGIN
  SELECT status INTO v_status FROM orders WHERE order_id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'order % tidak ditemukan', p_order_id;
  END IF;
  IF v_status <> 'pending' THEN
    RAISE EXCEPTION 'order % berstatus % â€” hanya order pending yang bisa dibatalkan',
      p_order_id, v_status;
  END IF;
  v_item := public.fn_restore_order_stock(p_order_id);
  UPDATE warehouse_holds SET status = 'released'
    WHERE order_item_id IN (SELECT order_item_id FROM order_items WHERE order_id = p_order_id);
  UPDATE payments SET status = 'failed' WHERE order_id = p_order_id AND status IN ('pending','verifying');
  UPDATE orders SET status = 'cancelled' WHERE order_id = p_order_id;
  RAISE NOTICE 'order % dibatalkan (% item), stok dikembalikan', p_order_id, v_item;
END $$;


--
-- Name: sp_deliver_shipment(integer, integer); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.sp_deliver_shipment(IN p_shipment_id integer, IN p_user_id integer)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_role text;
BEGIN
  SELECT r.role_name INTO v_role
    FROM users u JOIN roles r ON r.role_id = u.role_id WHERE u.user_id = p_user_id;
  IF v_role IS NULL OR v_role NOT IN ('warehouse', 'admin') THEN
    RAISE EXCEPTION 'hanya gudang atau admin yang boleh menandai sampai';
  END IF;
  UPDATE shipments SET status = 'delivered'
   WHERE shipment_id = p_shipment_id AND status = 'shipped';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'kiriman % tidak ada atau belum berstatus dikirim', p_shipment_id;
  END IF;
  RAISE NOTICE 'kiriman % sampai', p_shipment_id;
END $$;


--
-- Name: sp_expire_unpaid_orders(); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.sp_expire_unpaid_orders()
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE r RECORD; v_n integer := 0;
BEGIN
  FOR r IN SELECT order_id FROM orders
           WHERE status = 'pending'
             AND created_at < now() - interval '2 hours'
             AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.order_id = orders.order_id AND p.status = 'verifying')
           FOR UPDATE LOOP
    PERFORM public.fn_restore_order_stock(r.order_id);
    UPDATE payments SET status = 'failed' WHERE order_id = r.order_id AND status IN ('pending','verifying');
    UPDATE orders SET status = 'cancelled' WHERE order_id = r.order_id;
    v_n := v_n + 1;
  END LOOP;
  RAISE NOTICE 'sp_expire_unpaid_orders: % order kedaluwarsa dibatalkan', v_n;
END $$;


--
-- Name: sp_pack_shipment(integer, integer); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.sp_pack_shipment(IN p_shipment_id integer, IN p_user_id integer)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_role text;
BEGIN
  SELECT r.role_name INTO v_role
    FROM users u JOIN roles r ON r.role_id = u.role_id WHERE u.user_id = p_user_id;
  IF v_role IS NULL OR v_role NOT IN ('warehouse', 'admin') THEN
    RAISE EXCEPTION 'hanya gudang atau admin yang boleh packing';
  END IF;
  UPDATE shipments SET status = 'packing'
   WHERE shipment_id = p_shipment_id AND status = 'requested';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'kiriman % tidak ada atau tidak sedang menunggu packing', p_shipment_id;
  END IF;
  RAISE NOTICE 'kiriman % mulai dipacking', p_shipment_id;
END $$;


--
-- Name: sp_redeem_points(integer, integer); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.sp_redeem_points(IN p_user_id integer, IN p_reward_id integer)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_stock integer; v_cost numeric; v_balance numeric;
BEGIN
  SELECT stock INTO v_stock FROM rewards WHERE reward_id = p_reward_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'reward % tidak ditemukan', p_reward_id;
  END IF;
  IF v_stock < 1 THEN
    RAISE EXCEPTION 'stok reward habis';
  END IF;
  -- [FIX] kolom asli rewards.points_cost; ledger: change_amount negatif + type
  SELECT points_cost INTO v_cost FROM rewards WHERE reward_id = p_reward_id;
  v_balance := public.fn_user_point_balance(p_user_id);
  IF v_balance < v_cost THEN
    RAISE EXCEPTION 'poin tidak cukup (saldo %, butuh %)', v_balance, v_cost;
  END IF;
  INSERT INTO points_ledger (user_id, reward_id, change_amount, type)
    VALUES (p_user_id, p_reward_id, -v_cost::int, 'redeem');
  UPDATE rewards SET stock = stock - 1 WHERE reward_id = p_reward_id;
  RAISE NOTICE 'redeem sukses: user % mendapat reward % (-% poin)', p_user_id, p_reward_id, v_cost;
END $$;


--
-- Name: sp_ship_shipment(integer, integer, character varying, character varying, character varying); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.sp_ship_shipment(IN p_shipment_id integer, IN p_user_id integer, IN p_tracking character varying, IN p_carrier character varying, IN p_shopee_ref character varying DEFAULT NULL::character varying)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_role text; v_chan text; v_status text;
BEGIN
  SELECT r.role_name INTO v_role
    FROM users u JOIN roles r ON r.role_id = u.role_id WHERE u.user_id = p_user_id;
  IF v_role IS NULL OR v_role NOT IN ('warehouse', 'admin') THEN
    RAISE EXCEPTION 'hanya gudang atau admin yang boleh mengirim';
  END IF;
  IF p_tracking IS NULL OR length(p_tracking) < 5 THEN
    RAISE EXCEPTION 'nomor resi minimal 5 karakter';
  END IF;
  IF p_carrier IS NULL OR btrim(p_carrier) = '' THEN
    RAISE EXCEPTION 'kurir wajib diisi';
  END IF;
  SELECT channel, status::text INTO v_chan, v_status
    FROM shipments WHERE shipment_id = p_shipment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'kiriman % tidak ditemukan', p_shipment_id;
  END IF;
  IF v_status <> 'packing' THEN
    RAISE EXCEPTION 'kiriman % berstatus % â€” harus selesai dipacking dulu', p_shipment_id, v_status;
  END IF;
  IF v_chan = 'shopee' AND (p_shopee_ref IS NULL OR btrim(p_shopee_ref) = '') THEN
    RAISE EXCEPTION 'nomor pesanan Shopee wajib diisi untuk kiriman Shopee';
  END IF;
  UPDATE shipments
     SET status = 'shipped', tracking_number = p_tracking, carrier = p_carrier,
         shopee_order_ref = CASE WHEN v_chan = 'shopee' THEN p_shopee_ref ELSE NULL END,
         shipped_by = p_user_id, shipped_at = now()
   WHERE shipment_id = p_shipment_id;
  UPDATE warehouse_holds SET status = 'shipped'
   WHERE order_item_id IN (SELECT order_item_id FROM shipment_items WHERE shipment_id = p_shipment_id);
  RAISE NOTICE 'kiriman % dikirim (resi %)', p_shipment_id, p_tracking;
END $$;


--
-- Name: sp_submit_payment_proof(integer, integer, character varying, character varying); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.sp_submit_payment_proof(IN p_order_id integer, IN p_user_id integer, IN p_proof_url character varying, IN p_method character varying DEFAULT 'qris_mock'::character varying)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_owner integer; v_ostatus text; v_total numeric; v_pid integer; v_pstatus text;
BEGIN
  SELECT user_id, status::text, total INTO v_owner, v_ostatus, v_total
    FROM orders WHERE order_id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'order % tidak ditemukan', p_order_id;
  END IF;
  IF v_owner <> p_user_id THEN
    RAISE EXCEPTION 'order % bukan milik user %', p_order_id, p_user_id;
  END IF;
  IF v_ostatus <> 'pending' THEN
    RAISE EXCEPTION 'order % berstatus % â€” bukti hanya bisa dikirim untuk order pending', p_order_id, v_ostatus;
  END IF;
  IF p_proof_url IS NULL OR p_proof_url NOT LIKE 'uploads/payments/%' THEN
    RAISE EXCEPTION 'bukti bayar tidak valid (harus diawali uploads/payments/)';
  END IF;

  SELECT payment_id, status::text INTO v_pid, v_pstatus
    FROM payments WHERE order_id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO payments (order_id, amount, method, status, proof_url)
      VALUES (p_order_id, v_total, p_method::public.payment_method, 'verifying', p_proof_url);
  ELSIF v_pstatus IN ('pending', 'failed') THEN   -- failed = ditolak admin, boleh kirim ulang
    UPDATE payments
       SET proof_url = p_proof_url,
           method = p_method::public.payment_method,
           status = 'verifying',
           verified_by = NULL, verified_at = NULL
     WHERE payment_id = v_pid;
  ELSE
    RAISE EXCEPTION 'pembayaran order % berstatus % â€” tidak bisa kirim bukti', p_order_id, v_pstatus;
  END IF;
  RAISE NOTICE 'bukti bayar order % diterima, menunggu verifikasi admin', p_order_id;
END $$;


--
-- Name: sp_update_product_price(integer, numeric); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.sp_update_product_price(IN p_product_id integer, IN p_new_price numeric)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF p_new_price IS NULL OR p_new_price < 0 THEN
    RAISE EXCEPTION 'harga baru tidak valid';
  END IF;
  UPDATE products SET price = p_new_price WHERE product_id = p_product_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'produk % tidak ditemukan', p_product_id;
  END IF;
  RAISE NOTICE 'harga produk % -> % (tercatat di price_history)', p_product_id, p_new_price;
END $$;


--
-- Name: sp_verify_payment(integer, integer, boolean); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.sp_verify_payment(IN p_payment_id integer, IN p_admin_id integer, IN p_approve boolean)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE v_role text; v_oid integer; v_pstatus text; v_amount numeric; v_ostatus text; v_total numeric;
BEGIN
  SELECT r.role_name INTO v_role
    FROM users u JOIN roles r ON r.role_id = u.role_id WHERE u.user_id = p_admin_id;
  IF v_role IS DISTINCT FROM 'admin' THEN
    RAISE EXCEPTION 'hanya admin yang boleh memverifikasi pembayaran';
  END IF;

  SELECT order_id, status::text, amount INTO v_oid, v_pstatus, v_amount
    FROM payments WHERE payment_id = p_payment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'pembayaran % tidak ditemukan', p_payment_id;
  END IF;
  IF v_pstatus <> 'verifying' THEN
    RAISE EXCEPTION 'pembayaran % berstatus % â€” hanya yang verifying bisa diverifikasi', p_payment_id, v_pstatus;
  END IF;

  SELECT status::text, total INTO v_ostatus, v_total FROM orders WHERE order_id = v_oid FOR UPDATE;
  IF v_ostatus <> 'pending' THEN
    RAISE EXCEPTION 'order % berstatus % â€” tidak bisa diverifikasi', v_oid, v_ostatus;
  END IF;

  IF p_approve THEN
    IF v_amount <> v_total THEN
      RAISE EXCEPTION 'nominal pembayaran (%) tidak sama dengan total order (%)', v_amount, v_total;
    END IF;
    UPDATE payments
       SET status = 'paid', verified_by = p_admin_id, verified_at = now(), paid_at = now()
     WHERE payment_id = p_payment_id;            -- trigger: poin, hold, konsinyasi -> awaiting_ship
    UPDATE orders SET status = 'paid' WHERE order_id = v_oid;
    -- Barang konsinyasi yang laku langsung settled (sama seperti alur web / data seed)
    UPDATE consignments SET status = 'settled', settled_at = now()
     WHERE status = 'awaiting_ship'
       AND consignment_id IN (SELECT consignment_id FROM order_items
                              WHERE order_id = v_oid AND consignment_id IS NOT NULL);
    RAISE NOTICE 'pembayaran % di-ACC, order % lunas', p_payment_id, v_oid;
  ELSE
    UPDATE payments
       SET status = 'failed', verified_by = p_admin_id, verified_at = now()
     WHERE payment_id = p_payment_id;            -- order tetap pending, buyer boleh kirim ulang bukti
    RAISE NOTICE 'pembayaran % ditolak, order % tetap pending', p_payment_id, v_oid;
  END IF;
END $$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: allowed_consignment_transition; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.allowed_consignment_transition (
    from_status character varying(30) NOT NULL,
    to_status character varying(30) NOT NULL
);


--
-- Name: audit_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_log (
    audit_id bigint NOT NULL,
    table_name character varying(63) NOT NULL,
    operation character varying(10) NOT NULL,
    row_id text,
    row_data jsonb,
    db_user character varying(63) DEFAULT COALESCE(NULLIF(current_setting('app.web_user'::text, true), ''::text), (CURRENT_USER)::text) NOT NULL,
    changed_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: audit_log_audit_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.audit_log_audit_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: audit_log_audit_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.audit_log_audit_id_seq OWNED BY public.audit_log.audit_id;


--
-- Name: buy_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.buy_requests (
    buy_request_id integer NOT NULL,
    user_id integer NOT NULL,
    item_description character varying(255) NOT NULL,
    member_id integer,
    era_id integer,
    budget_max numeric(10,2),
    status public.buy_request_status DEFAULT 'open'::public.buy_request_status NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: buy_requests_buy_request_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.buy_requests_buy_request_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: buy_requests_buy_request_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.buy_requests_buy_request_id_seq OWNED BY public.buy_requests.buy_request_id;


--
-- Name: categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categories (
    category_id integer NOT NULL,
    category_name character varying(50) NOT NULL
);


--
-- Name: categories_category_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.categories_category_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: categories_category_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.categories_category_id_seq OWNED BY public.categories.category_id;


--
-- Name: consignment_status_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.consignment_status_log (
    log_id bigint NOT NULL,
    consignment_id integer NOT NULL,
    old_status character varying(30),
    new_status character varying(30) NOT NULL,
    changed_by character varying(63) DEFAULT COALESCE(NULLIF(current_setting('app.web_user'::text, true), ''::text), (CURRENT_USER)::text) NOT NULL,
    changed_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: consignment_status_log_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.consignment_status_log_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: consignment_status_log_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.consignment_status_log_log_id_seq OWNED BY public.consignment_status_log.log_id;


--
-- Name: consignments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.consignments (
    consignment_id integer NOT NULL,
    seller_id integer NOT NULL,
    product_id integer NOT NULL,
    status public.consignment_status DEFAULT 'pending'::public.consignment_status NOT NULL,
    fee_amount numeric(10,2) DEFAULT 5000 NOT NULL,
    agreed_price numeric(10,2) NOT NULL,
    submitted_at timestamp without time zone DEFAULT now() NOT NULL,
    approved_by integer,
    settled_at timestamp without time zone,
    updated_at timestamp with time zone
);


--
-- Name: consignments_consignment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.consignments_consignment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: consignments_consignment_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.consignments_consignment_id_seq OWNED BY public.consignments.consignment_id;


--
-- Name: eras; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.eras (
    era_id integer NOT NULL,
    group_id integer NOT NULL,
    era_name character varying(80) NOT NULL,
    release_year integer
);


--
-- Name: eras_era_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.eras_era_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: eras_era_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.eras_era_id_seq OWNED BY public.eras.era_id;


--
-- Name: groups; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.groups (
    group_id integer NOT NULL,
    group_name character varying(100) NOT NULL,
    company character varying(80),
    status character varying(20) DEFAULT 'active'::character varying NOT NULL
);


--
-- Name: groups_group_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.groups_group_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: groups_group_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.groups_group_id_seq OWNED BY public.groups.group_id;


--
-- Name: login_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.login_log (
    log_id bigint NOT NULL,
    user_id integer NOT NULL,
    login_at timestamp with time zone NOT NULL,
    db_user character varying(63) DEFAULT COALESCE(NULLIF(current_setting('app.web_user'::text, true), ''::text), (CURRENT_USER)::text) NOT NULL
);


--
-- Name: login_log_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.login_log_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: login_log_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.login_log_log_id_seq OWNED BY public.login_log.log_id;


--
-- Name: members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.members (
    member_id integer NOT NULL,
    group_id integer NOT NULL,
    stage_name character varying(50) NOT NULL,
    full_name character varying(100),
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    left_date date,
    CONSTRAINT members_status_check CHECK (((status)::text = ANY (ARRAY[('active'::character varying)::text, ('inactive'::character varying)::text, ('left'::character varying)::text])))
);


--
-- Name: members_member_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.members_member_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: members_member_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.members_member_id_seq OWNED BY public.members.member_id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    order_item_id integer NOT NULL,
    order_id integer NOT NULL,
    product_id integer NOT NULL,
    qty integer NOT NULL,
    price_at_purchase numeric(10,2) NOT NULL,
    fee_amount numeric(10,2) DEFAULT 0 NOT NULL,
    consignment_id integer,
    unit_price numeric(12,2) DEFAULT 0 NOT NULL
);


--
-- Name: order_items_order_item_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_items_order_item_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_items_order_item_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_items_order_item_id_seq OWNED BY public.order_items.order_item_id;


--
-- Name: order_status_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_status_log (
    log_id bigint NOT NULL,
    order_id integer NOT NULL,
    old_status character varying(30),
    new_status character varying(30) NOT NULL,
    changed_by character varying(63) DEFAULT COALESCE(NULLIF(current_setting('app.web_user'::text, true), ''::text), (CURRENT_USER)::text) NOT NULL,
    changed_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: order_status_log_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_status_log_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_status_log_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_status_log_log_id_seq OWNED BY public.order_status_log.log_id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    order_id integer NOT NULL,
    user_id integer NOT NULL,
    status public.order_status DEFAULT 'pending'::public.order_status NOT NULL,
    subtotal numeric(10,2) DEFAULT 0 NOT NULL,
    shipping_cost numeric(10,2) DEFAULT 0 NOT NULL,
    total numeric(10,2) NOT NULL,
    ship_city character varying(50) NOT NULL,
    ship_country character varying(50) NOT NULL,
    ship_address character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone
);


--
-- Name: orders_order_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.orders_order_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: orders_order_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.orders_order_id_seq OWNED BY public.orders.order_id;


--
-- Name: payment_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_log (
    log_id bigint NOT NULL,
    payment_id integer,
    order_id integer,
    old_status character varying(30),
    new_status character varying(30),
    amount numeric(12,2),
    changed_by character varying(63) DEFAULT COALESCE(NULLIF(current_setting('app.web_user'::text, true), ''::text), (CURRENT_USER)::text) NOT NULL,
    changed_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: payment_log_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payment_log_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payment_log_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payment_log_log_id_seq OWNED BY public.payment_log.log_id;


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    payment_id integer NOT NULL,
    order_id integer NOT NULL,
    amount numeric(10,2) NOT NULL,
    method public.payment_method NOT NULL,
    status public.payment_status DEFAULT 'pending'::public.payment_status NOT NULL,
    proof_url character varying(255),
    paid_at timestamp without time zone,
    verified_by integer,
    verified_at timestamp without time zone,
    updated_at timestamp with time zone,
    CONSTRAINT chk_payment_proof_relative_path CHECK (((proof_url IS NULL) OR ((proof_url)::text ~~ 'uploads/payments/%'::text)))
);


--
-- Name: payments_payment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payments_payment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payments_payment_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payments_payment_id_seq OWNED BY public.payments.payment_id;


--
-- Name: points_ledger; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.points_ledger (
    ledger_id integer NOT NULL,
    user_id integer NOT NULL,
    order_id integer,
    reward_id integer,
    change_amount integer NOT NULL,
    type public.point_type NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: points_ledger_ledger_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.points_ledger_ledger_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: points_ledger_ledger_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.points_ledger_ledger_id_seq OWNED BY public.points_ledger.ledger_id;


--
-- Name: price_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.price_history (
    log_id bigint NOT NULL,
    product_id integer NOT NULL,
    old_price numeric(12,2),
    new_price numeric(12,2) NOT NULL,
    changed_by character varying(63) DEFAULT COALESCE(NULLIF(current_setting('app.web_user'::text, true), ''::text), (CURRENT_USER)::text) NOT NULL,
    changed_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: price_history_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.price_history_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: price_history_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.price_history_log_id_seq OWNED BY public.price_history.log_id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    product_id integer NOT NULL,
    product_code character varying(30) NOT NULL,
    product_name character varying(150) NOT NULL,
    member_id integer NOT NULL,
    era_id integer NOT NULL,
    category_id integer NOT NULL,
    supplier_id integer,
    type public.product_type NOT NULL,
    origin_country public.origin_country NOT NULL,
    condition_grade public.condition_grade NOT NULL,
    price numeric(10,2) NOT NULL,
    stock integer NOT NULL,
    description text,
    image_url character varying(255),
    is_active boolean DEFAULT true NOT NULL,
    updated_at timestamp with time zone,
    sold_count integer DEFAULT 0 NOT NULL
);


--
-- Name: products_product_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.products_product_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: products_product_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.products_product_id_seq OWNED BY public.products.product_id;


--
-- Name: rewards; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rewards (
    reward_id integer NOT NULL,
    reward_name character varying(100) NOT NULL,
    points_cost integer DEFAULT 100 NOT NULL,
    stock integer DEFAULT 0 NOT NULL,
    image_url character varying(255),
    label_code character varying(8),
    description character varying(150),
    updated_at timestamp with time zone
);


--
-- Name: rewards_reward_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rewards_reward_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rewards_reward_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rewards_reward_id_seq OWNED BY public.rewards.reward_id;


--
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    role_id integer NOT NULL,
    role_name character varying(20) NOT NULL
);


--
-- Name: roles_role_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.roles_role_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: roles_role_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.roles_role_id_seq OWNED BY public.roles.role_id;


--
-- Name: seller_profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.seller_profiles (
    user_id integer NOT NULL,
    shop_name character varying(100),
    bank_name character varying(50),
    bank_account_no character varying(30)
);


--
-- Name: shipment_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shipment_items (
    shipment_item_id integer NOT NULL,
    shipment_id integer NOT NULL,
    order_item_id integer NOT NULL
);


--
-- Name: shipment_items_shipment_item_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.shipment_items_shipment_item_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: shipment_items_shipment_item_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.shipment_items_shipment_item_id_seq OWNED BY public.shipment_items.shipment_item_id;


--
-- Name: shipments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shipments (
    shipment_id integer NOT NULL,
    user_id integer NOT NULL,
    reward_id integer,
    claim_code character varying(20) NOT NULL,
    tracking_number character varying(50),
    carrier character varying(50),
    address character varying(255) NOT NULL,
    city character varying(50) NOT NULL,
    country character varying(50) NOT NULL,
    shipping_cost numeric(10,2) DEFAULT 0 NOT NULL,
    channel character varying(20) DEFAULT 'mandiri'::character varying NOT NULL,
    shopee_order_ref character varying(50),
    status public.shipment_status DEFAULT 'requested'::public.shipment_status NOT NULL,
    shipped_by integer,
    shipped_at timestamp without time zone,
    CONSTRAINT chk_shipments_channel CHECK (((channel)::text = ANY (ARRAY[('mandiri'::character varying)::text, ('shopee'::character varying)::text]))),
    CONSTRAINT chk_shopee_free_shipping CHECK ((((channel)::text <> 'shopee'::text) OR (shipping_cost = (0)::numeric)))
);


--
-- Name: shipments_shipment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.shipments_shipment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: shipments_shipment_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.shipments_shipment_id_seq OWNED BY public.shipments.shipment_id;


--
-- Name: stock_movements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_movements (
    movement_id integer NOT NULL,
    product_id integer NOT NULL,
    user_id integer NOT NULL,
    change_type public.movement_type NOT NULL,
    qty integer NOT NULL,
    reference_note character varying(255),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    note character varying(255)
);


--
-- Name: stock_movements_movement_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stock_movements_movement_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stock_movements_movement_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stock_movements_movement_id_seq OWNED BY public.stock_movements.movement_id;


--
-- Name: suppliers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.suppliers (
    supplier_id integer NOT NULL,
    supplier_name character varying(100) NOT NULL,
    country character varying(50),
    contact_info character varying(255)
);


--
-- Name: suppliers_supplier_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.suppliers_supplier_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: suppliers_supplier_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.suppliers_supplier_id_seq OWNED BY public.suppliers.supplier_id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    user_id integer NOT NULL,
    username character varying(50) NOT NULL,
    role_id integer NOT NULL,
    full_name character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    password_hash character varying(255) NOT NULL,
    phone character varying(20),
    address character varying(255),
    city character varying(50),
    province character varying(50),
    country character varying(50) DEFAULT 'Indonesia'::character varying NOT NULL,
    postal_code character varying(10),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone,
    last_login timestamp with time zone,
    is_seller boolean DEFAULT false NOT NULL
);


--
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_user_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_user_id_seq OWNED BY public.users.user_id;


--
-- Name: v_catalog; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_catalog AS
 SELECT p.product_id,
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
   FROM ((((public.products p
     JOIN public.members m ON ((m.member_id = p.member_id)))
     JOIN public.eras e ON ((e.era_id = p.era_id)))
     JOIN public.groups g ON ((g.group_id = m.group_id)))
     JOIN public.categories c ON ((c.category_id = p.category_id)))
  WHERE (p.is_active = true);


--
-- Name: v_consigner_settlement; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_consigner_settlement AS
 SELECT cs.consignment_id,
    cs.seller_id,
    u.username,
    p.product_name,
    cs.agreed_price,
    oi.price_at_purchase AS buyer_paid,
    oi.fee_amount,
    (oi.price_at_purchase - oi.fee_amount) AS settlement
   FROM (((public.consignments cs
     JOIN public.users u ON ((u.user_id = cs.seller_id)))
     JOIN public.products p ON ((p.product_id = cs.product_id)))
     LEFT JOIN public.order_items oi ON ((oi.consignment_id = cs.consignment_id)))
  WHERE (cs.status = ANY (ARRAY['sold'::public.consignment_status, 'settled'::public.consignment_status]));


--
-- Name: v_low_stock; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_low_stock AS
 SELECT product_id,
    price,
    stock,
    is_active,
    sold_count
   FROM public.products
  WHERE (COALESCE(is_active, true) AND (stock <= 5));


--
-- Name: v_monthly_sales; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_monthly_sales AS
 SELECT date_trunc('month'::text, o.created_at) AS bulan,
    count(*) AS jumlah_order,
    sum(o.total) AS omzet
   FROM (public.orders o
     JOIN public.payments pm ON ((pm.order_id = o.order_id)))
  WHERE (pm.status = 'paid'::public.payment_status)
  GROUP BY (date_trunc('month'::text, o.created_at));


--
-- Name: v_order_timeline; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_order_timeline AS
 SELECT o.order_id,
    o.status AS status_kini,
    l.old_status,
    l.new_status,
    l.changed_by,
    l.changed_at
   FROM (public.orders o
     LEFT JOIN public.order_status_log l ON ((l.order_id = o.order_id)))
  ORDER BY o.order_id, l.changed_at;


--
-- Name: v_shipping_recap; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_shipping_recap AS
 SELECT city,
    country,
    count(*) AS jumlah_kiriman,
    sum(shipping_cost) AS total_ongkir
   FROM public.shipments
  GROUP BY city, country;


--
-- Name: v_supply_recap; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_supply_recap AS
 SELECT COALESCE(s.supplier_name, 'Stok Sendiri'::character varying) AS sumber,
    COALESCE(s.country, '-'::character varying) AS negara,
    count(p.product_id) AS jml_produk,
    COALESCE(sum(p.stock), (0)::bigint) AS total_stok
   FROM (public.products p
     LEFT JOIN public.suppliers s ON ((s.supplier_id = p.supplier_id)))
  GROUP BY s.supplier_id, s.supplier_name, s.country;


--
-- Name: v_user_points; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.v_user_points AS
 SELECT user_id,
    sum(change_amount) AS point_balance
   FROM public.points_ledger
  GROUP BY user_id;


--
-- Name: warehouse_holds; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.warehouse_holds (
    hold_id integer NOT NULL,
    order_item_id integer NOT NULL,
    qty integer NOT NULL,
    status public.warehouse_hold_status DEFAULT 'held'::public.warehouse_hold_status NOT NULL,
    received_by integer,
    stored_at timestamp without time zone DEFAULT now() NOT NULL,
    note character varying(255)
);


--
-- Name: warehouse_holds_hold_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.warehouse_holds_hold_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: warehouse_holds_hold_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.warehouse_holds_hold_id_seq OWNED BY public.warehouse_holds.hold_id;


--
-- Name: wishlist; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wishlist (
    wishlist_id integer NOT NULL,
    user_id integer NOT NULL,
    product_id integer NOT NULL,
    target_amount numeric(10,2),
    saved_amount numeric(10,2) DEFAULT 0 NOT NULL
);


--
-- Name: wishlist_wishlist_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.wishlist_wishlist_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: wishlist_wishlist_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.wishlist_wishlist_id_seq OWNED BY public.wishlist.wishlist_id;


--
-- Name: audit_log audit_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_log ALTER COLUMN audit_id SET DEFAULT nextval('public.audit_log_audit_id_seq'::regclass);


--
-- Name: buy_requests buy_request_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.buy_requests ALTER COLUMN buy_request_id SET DEFAULT nextval('public.buy_requests_buy_request_id_seq'::regclass);


--
-- Name: categories category_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories ALTER COLUMN category_id SET DEFAULT nextval('public.categories_category_id_seq'::regclass);


--
-- Name: consignment_status_log log_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consignment_status_log ALTER COLUMN log_id SET DEFAULT nextval('public.consignment_status_log_log_id_seq'::regclass);


--
-- Name: consignments consignment_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consignments ALTER COLUMN consignment_id SET DEFAULT nextval('public.consignments_consignment_id_seq'::regclass);


--
-- Name: eras era_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eras ALTER COLUMN era_id SET DEFAULT nextval('public.eras_era_id_seq'::regclass);


--
-- Name: groups group_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.groups ALTER COLUMN group_id SET DEFAULT nextval('public.groups_group_id_seq'::regclass);


--
-- Name: login_log log_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.login_log ALTER COLUMN log_id SET DEFAULT nextval('public.login_log_log_id_seq'::regclass);


--
-- Name: members member_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.members ALTER COLUMN member_id SET DEFAULT nextval('public.members_member_id_seq'::regclass);


--
-- Name: order_items order_item_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items ALTER COLUMN order_item_id SET DEFAULT nextval('public.order_items_order_item_id_seq'::regclass);


--
-- Name: order_status_log log_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_status_log ALTER COLUMN log_id SET DEFAULT nextval('public.order_status_log_log_id_seq'::regclass);


--
-- Name: orders order_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders ALTER COLUMN order_id SET DEFAULT nextval('public.orders_order_id_seq'::regclass);


--
-- Name: payment_log log_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_log ALTER COLUMN log_id SET DEFAULT nextval('public.payment_log_log_id_seq'::regclass);


--
-- Name: payments payment_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments ALTER COLUMN payment_id SET DEFAULT nextval('public.payments_payment_id_seq'::regclass);


--
-- Name: points_ledger ledger_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.points_ledger ALTER COLUMN ledger_id SET DEFAULT nextval('public.points_ledger_ledger_id_seq'::regclass);


--
-- Name: price_history log_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_history ALTER COLUMN log_id SET DEFAULT nextval('public.price_history_log_id_seq'::regclass);


--
-- Name: products product_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products ALTER COLUMN product_id SET DEFAULT nextval('public.products_product_id_seq'::regclass);


--
-- Name: rewards reward_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rewards ALTER COLUMN reward_id SET DEFAULT nextval('public.rewards_reward_id_seq'::regclass);


--
-- Name: roles role_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles ALTER COLUMN role_id SET DEFAULT nextval('public.roles_role_id_seq'::regclass);


--
-- Name: shipment_items shipment_item_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipment_items ALTER COLUMN shipment_item_id SET DEFAULT nextval('public.shipment_items_shipment_item_id_seq'::regclass);


--
-- Name: shipments shipment_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments ALTER COLUMN shipment_id SET DEFAULT nextval('public.shipments_shipment_id_seq'::regclass);


--
-- Name: stock_movements movement_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements ALTER COLUMN movement_id SET DEFAULT nextval('public.stock_movements_movement_id_seq'::regclass);


--
-- Name: suppliers supplier_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.suppliers ALTER COLUMN supplier_id SET DEFAULT nextval('public.suppliers_supplier_id_seq'::regclass);


--
-- Name: users user_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN user_id SET DEFAULT nextval('public.users_user_id_seq'::regclass);


--
-- Name: warehouse_holds hold_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouse_holds ALTER COLUMN hold_id SET DEFAULT nextval('public.warehouse_holds_hold_id_seq'::regclass);


--
-- Name: wishlist wishlist_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist ALTER COLUMN wishlist_id SET DEFAULT nextval('public.wishlist_wishlist_id_seq'::regclass);


--
-- Name: allowed_consignment_transition allowed_consignment_transition_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.allowed_consignment_transition
    ADD CONSTRAINT allowed_consignment_transition_pkey PRIMARY KEY (from_status, to_status);


--
-- Name: audit_log audit_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT audit_log_pkey PRIMARY KEY (audit_id);


--
-- Name: buy_requests buy_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.buy_requests
    ADD CONSTRAINT buy_requests_pkey PRIMARY KEY (buy_request_id);


--
-- Name: categories categories_category_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_category_name_key UNIQUE (category_name);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (category_id);


--
-- Name: consignment_status_log consignment_status_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consignment_status_log
    ADD CONSTRAINT consignment_status_log_pkey PRIMARY KEY (log_id);


--
-- Name: consignments consignments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consignments
    ADD CONSTRAINT consignments_pkey PRIMARY KEY (consignment_id);


--
-- Name: consignments consignments_product_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consignments
    ADD CONSTRAINT consignments_product_id_key UNIQUE (product_id);


--
-- Name: eras eras_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eras
    ADD CONSTRAINT eras_pkey PRIMARY KEY (era_id);


--
-- Name: groups groups_group_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.groups
    ADD CONSTRAINT groups_group_name_key UNIQUE (group_name);


--
-- Name: groups groups_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.groups
    ADD CONSTRAINT groups_pkey PRIMARY KEY (group_id);


--
-- Name: login_log login_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.login_log
    ADD CONSTRAINT login_log_pkey PRIMARY KEY (log_id);


--
-- Name: members members_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_pkey PRIMARY KEY (member_id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (order_item_id);


--
-- Name: order_status_log order_status_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_status_log
    ADD CONSTRAINT order_status_log_pkey PRIMARY KEY (log_id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (order_id);


--
-- Name: payment_log payment_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_log
    ADD CONSTRAINT payment_log_pkey PRIMARY KEY (log_id);


--
-- Name: payments payments_order_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_order_id_key UNIQUE (order_id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (payment_id);


--
-- Name: points_ledger points_ledger_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.points_ledger
    ADD CONSTRAINT points_ledger_pkey PRIMARY KEY (ledger_id);


--
-- Name: price_history price_history_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_history
    ADD CONSTRAINT price_history_pkey PRIMARY KEY (log_id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (product_id);


--
-- Name: products products_product_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_product_code_key UNIQUE (product_code);


--
-- Name: rewards rewards_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rewards
    ADD CONSTRAINT rewards_pkey PRIMARY KEY (reward_id);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (role_id);


--
-- Name: roles roles_role_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_role_name_key UNIQUE (role_name);


--
-- Name: seller_profiles seller_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_profiles
    ADD CONSTRAINT seller_profiles_pkey PRIMARY KEY (user_id);


--
-- Name: shipment_items shipment_items_order_item_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipment_items
    ADD CONSTRAINT shipment_items_order_item_id_key UNIQUE (order_item_id);


--
-- Name: shipment_items shipment_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipment_items
    ADD CONSTRAINT shipment_items_pkey PRIMARY KEY (shipment_item_id);


--
-- Name: shipments shipments_claim_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT shipments_claim_code_key UNIQUE (claim_code);


--
-- Name: shipments shipments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT shipments_pkey PRIMARY KEY (shipment_id);


--
-- Name: stock_movements stock_movements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_pkey PRIMARY KEY (movement_id);


--
-- Name: suppliers suppliers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_pkey PRIMARY KEY (supplier_id);


--
-- Name: eras uk_group_era; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eras
    ADD CONSTRAINT uk_group_era UNIQUE (group_id, era_name);


--
-- Name: members uk_group_stage; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT uk_group_stage UNIQUE (group_id, stage_name);


--
-- Name: wishlist uk_user_product_wishlist; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist
    ADD CONSTRAINT uk_user_product_wishlist UNIQUE (user_id, product_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: warehouse_holds warehouse_holds_order_item_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouse_holds
    ADD CONSTRAINT warehouse_holds_order_item_id_key UNIQUE (order_item_id);


--
-- Name: warehouse_holds warehouse_holds_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouse_holds
    ADD CONSTRAINT warehouse_holds_pkey PRIMARY KEY (hold_id);


--
-- Name: wishlist wishlist_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist
    ADD CONSTRAINT wishlist_pkey PRIMARY KEY (wishlist_id);


--
-- Name: products trg_audit_products; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_audit_products AFTER INSERT OR DELETE OR UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.fn_audit_row();


--
-- Name: order_items trg_bump_sold_count; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_bump_sold_count AFTER INSERT ON public.order_items FOR EACH ROW EXECUTE FUNCTION public.fn_bump_sold_count();


--
-- Name: consignments trg_guard_consignment_transition; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_guard_consignment_transition BEFORE UPDATE OF status ON public.consignments FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION public.fn_guard_consignment_transition();


--
-- Name: products trg_guard_delete_product; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_guard_delete_product BEFORE DELETE ON public.products FOR EACH ROW EXECUTE FUNCTION public.fn_guard_delete_product();


--
-- Name: order_items trg_guard_order_item; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_guard_order_item BEFORE INSERT ON public.order_items FOR EACH ROW EXECUTE FUNCTION public.fn_guard_order_item();


--
-- Name: order_items trg_guard_order_items_locked; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_guard_order_items_locked BEFORE DELETE OR UPDATE ON public.order_items FOR EACH ROW EXECUTE FUNCTION public.fn_guard_order_items_locked();


--
-- Name: payments trg_guard_payment_amount; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_guard_payment_amount BEFORE INSERT OR UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.fn_guard_payment_amount();


--
-- Name: products trg_guard_price_positive; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_guard_price_positive BEFORE INSERT OR UPDATE ON public.products FOR EACH ROW WHEN ((new.price < (0)::numeric)) EXECUTE FUNCTION public.fn_guard_price_positive();


--
-- Name: users trg_guard_username; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_guard_username BEFORE INSERT OR UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.fn_guard_username();


--
-- Name: wishlist trg_guard_wishlist_dup; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_guard_wishlist_dup BEFORE INSERT ON public.wishlist FOR EACH ROW EXECUTE FUNCTION public.fn_guard_wishlist_dup();


--
-- Name: consignments trg_log_consignment_status; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_log_consignment_status AFTER UPDATE OF status ON public.consignments FOR EACH ROW EXECUTE FUNCTION public.fn_log_consignment_status();


--
-- Name: users trg_log_login; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_log_login BEFORE UPDATE OF last_login ON public.users FOR EACH ROW WHEN ((new.last_login IS DISTINCT FROM old.last_login)) EXECUTE FUNCTION public.fn_log_login();


--
-- Name: orders trg_log_order_status; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_log_order_status AFTER UPDATE OF status ON public.orders FOR EACH ROW EXECUTE FUNCTION public.fn_log_order_status();


--
-- Name: payments trg_log_payment; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_log_payment AFTER INSERT OR UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.fn_log_payment();


--
-- Name: products trg_log_price_history; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_log_price_history BEFORE UPDATE OF price ON public.products FOR EACH ROW WHEN ((new.price IS DISTINCT FROM old.price)) EXECUTE FUNCTION public.fn_log_price_history();


--
-- Name: payments trg_payment_paid; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_payment_paid AFTER UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.fn_payment_paid();


--
-- Name: order_items trg_recalc_order_total; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_recalc_order_total AFTER INSERT OR DELETE OR UPDATE ON public.order_items FOR EACH ROW EXECUTE FUNCTION public.fn_recalc_order_total();


--
-- Name: points_ledger trg_redeem_guard; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_redeem_guard BEFORE INSERT ON public.points_ledger FOR EACH ROW EXECUTE FUNCTION public.fn_redeem_guard();


--
-- Name: order_items trg_stock_out; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_stock_out AFTER INSERT ON public.order_items FOR EACH ROW EXECUTE FUNCTION public.fn_stock_out();


--
-- Name: consignments trg_touch_consignments; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_touch_consignments BEFORE UPDATE ON public.consignments FOR EACH ROW EXECUTE FUNCTION public.fn_touch_updated_at();


--
-- Name: orders trg_touch_orders; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_touch_orders BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.fn_touch_updated_at();


--
-- Name: payments trg_touch_payments; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_touch_payments BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.fn_touch_updated_at();


--
-- Name: products trg_touch_products; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_touch_products BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.fn_touch_updated_at();


--
-- Name: rewards trg_touch_rewards; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_touch_rewards BEFORE UPDATE ON public.rewards FOR EACH ROW EXECUTE FUNCTION public.fn_touch_updated_at();


--
-- Name: users trg_touch_users; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_touch_users BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.fn_touch_updated_at();


--
-- Name: buy_requests fk_buy_requests_era; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.buy_requests
    ADD CONSTRAINT fk_buy_requests_era FOREIGN KEY (era_id) REFERENCES public.eras(era_id);


--
-- Name: buy_requests fk_buy_requests_member; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.buy_requests
    ADD CONSTRAINT fk_buy_requests_member FOREIGN KEY (member_id) REFERENCES public.members(member_id);


--
-- Name: buy_requests fk_buy_requests_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.buy_requests
    ADD CONSTRAINT fk_buy_requests_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: consignments fk_consignments_approved_by; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consignments
    ADD CONSTRAINT fk_consignments_approved_by FOREIGN KEY (approved_by) REFERENCES public.users(user_id);


--
-- Name: consignments fk_consignments_product; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consignments
    ADD CONSTRAINT fk_consignments_product FOREIGN KEY (product_id) REFERENCES public.products(product_id);


--
-- Name: consignments fk_consignments_seller; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.consignments
    ADD CONSTRAINT fk_consignments_seller FOREIGN KEY (seller_id) REFERENCES public.users(user_id);


--
-- Name: eras fk_eras_group; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eras
    ADD CONSTRAINT fk_eras_group FOREIGN KEY (group_id) REFERENCES public.groups(group_id);


--
-- Name: members fk_members_group; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT fk_members_group FOREIGN KEY (group_id) REFERENCES public.groups(group_id);


--
-- Name: order_items fk_order_items_consignment; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT fk_order_items_consignment FOREIGN KEY (consignment_id) REFERENCES public.consignments(consignment_id);


--
-- Name: order_items fk_order_items_order; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES public.orders(order_id);


--
-- Name: order_items fk_order_items_product; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES public.products(product_id);


--
-- Name: orders fk_orders_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: payments fk_payments_order; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES public.orders(order_id);


--
-- Name: payments fk_payments_verified_by; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payments_verified_by FOREIGN KEY (verified_by) REFERENCES public.users(user_id);


--
-- Name: points_ledger fk_points_ledger_order; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.points_ledger
    ADD CONSTRAINT fk_points_ledger_order FOREIGN KEY (order_id) REFERENCES public.orders(order_id);


--
-- Name: points_ledger fk_points_ledger_reward; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.points_ledger
    ADD CONSTRAINT fk_points_ledger_reward FOREIGN KEY (reward_id) REFERENCES public.rewards(reward_id);


--
-- Name: points_ledger fk_points_ledger_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.points_ledger
    ADD CONSTRAINT fk_points_ledger_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: products fk_products_category; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES public.categories(category_id);


--
-- Name: products fk_products_era; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT fk_products_era FOREIGN KEY (era_id) REFERENCES public.eras(era_id);


--
-- Name: products fk_products_member; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT fk_products_member FOREIGN KEY (member_id) REFERENCES public.members(member_id);


--
-- Name: products fk_products_supplier; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT fk_products_supplier FOREIGN KEY (supplier_id) REFERENCES public.suppliers(supplier_id);


--
-- Name: seller_profiles fk_seller_profiles_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seller_profiles
    ADD CONSTRAINT fk_seller_profiles_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: shipment_items fk_shipment_items_order_item; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipment_items
    ADD CONSTRAINT fk_shipment_items_order_item FOREIGN KEY (order_item_id) REFERENCES public.order_items(order_item_id);


--
-- Name: shipment_items fk_shipment_items_shipment; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipment_items
    ADD CONSTRAINT fk_shipment_items_shipment FOREIGN KEY (shipment_id) REFERENCES public.shipments(shipment_id);


--
-- Name: shipments fk_shipments_reward; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT fk_shipments_reward FOREIGN KEY (reward_id) REFERENCES public.rewards(reward_id);


--
-- Name: shipments fk_shipments_shipped_by; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT fk_shipments_shipped_by FOREIGN KEY (shipped_by) REFERENCES public.users(user_id);


--
-- Name: shipments fk_shipments_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT fk_shipments_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: stock_movements fk_stock_movements_product; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT fk_stock_movements_product FOREIGN KEY (product_id) REFERENCES public.products(product_id);


--
-- Name: stock_movements fk_stock_movements_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT fk_stock_movements_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: users fk_users_role; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES public.roles(role_id);


--
-- Name: warehouse_holds fk_warehouse_holds_order_item; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouse_holds
    ADD CONSTRAINT fk_warehouse_holds_order_item FOREIGN KEY (order_item_id) REFERENCES public.order_items(order_item_id);


--
-- Name: warehouse_holds fk_warehouse_holds_received_by; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouse_holds
    ADD CONSTRAINT fk_warehouse_holds_received_by FOREIGN KEY (received_by) REFERENCES public.users(user_id);


--
-- Name: wishlist fk_wishlist_product; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist
    ADD CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id) REFERENCES public.products(product_id);


--
-- Name: wishlist fk_wishlist_user; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist
    ADD CONSTRAINT fk_wishlist_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- PostgreSQL database dump complete
--

\unrestrict NXNWpKJMNdVNoi8aS995er4ShcfSeNmOppfUz9hdoEuS0Ms6RouU7XbTh2BepVe
