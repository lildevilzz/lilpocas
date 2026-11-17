
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'

        CREATE OR REPLACE FUNCTION public.fn_audit_row()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        DECLARE
            v_row jsonb;
            v_id text;
        BEGIN
            IF TG_OP = 'DELETE' THEN
                v_row := to_jsonb(OLD);
            ELSE
                v_row := to_jsonb(NEW);
            END IF;

            v_id := COALESCE(
                v_row->>'product_id',
                v_row->>'user_id',
                v_row->>'order_id',
                v_row->>'consignment_id',
                v_row->>'reward_id'
            );

            INSERT INTO audit_log (table_name, operation, row_id, row_data)
            VALUES (TG_TABLE_NAME, TG_OP, v_id, v_row);

            RETURN COALESCE(NEW, OLD);
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_bump_sold_count()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            UPDATE products
            SET sold_count = sold_count + NEW.qty
            WHERE product_id = NEW.product_id;

            RETURN NULL;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_guard_consignment_transition()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1
                FROM allowed_consignment_transition t
                WHERE t.from_status = OLD.status::text
                  AND t.to_status = NEW.status::text
            ) THEN
                RAISE EXCEPTION
                    'transisi konsinyasa % -> % tidak diizinkan (tambah baris di allowed_consignment_transition)',
                    OLD.status, NEW.status;
            END IF;

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_guard_delete_product()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            IF EXISTS (
                SELECT 1
                FROM order_items oi
                WHERE oi.product_id = OLD.product_id
            ) THEN
                RAISE EXCEPTION
                    'produk pernah dibeli — jangan dihapus, pakai is_active = false';
            END IF;

            RETURN OLD;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_guard_order_item()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        DECLARE
            v_stock integer;
            v_active boolean;
            v_needed integer;
        BEGIN
            IF NEW.qty IS NULL OR NEW.qty <= 0 THEN
                RAISE EXCEPTION 'qty pembelian harus lebih dari 0';
            END IF;

            SELECT stock, is_active
            INTO v_stock, v_active
            FROM products
            WHERE product_id = NEW.product_id
            FOR UPDATE;

            IF NOT FOUND THEN
                RAISE EXCEPTION 'produk % tidak ditemukan', NEW.product_id;
            END IF;

            IF COALESCE(v_active, true) = false THEN
                RAISE EXCEPTION 'produk sedang tidak aktif';
            END IF;

            IF TG_OP = 'UPDATE' THEN
                v_needed := NEW.qty - OLD.qty;
            ELSE
                v_needed := NEW.qty;
            END IF;

            IF v_needed > v_stock THEN
                RAISE EXCEPTION
                    'stok tidak cukup (sisa %, diminta %)',
                    v_stock, v_needed;
            END IF;

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_guard_order_items_locked()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        DECLARE
            v_status varchar(30);
            v_oid integer;
        BEGIN
            v_oid := COALESCE(NEW.order_id, OLD.order_id);

            SELECT status
            INTO v_status
            FROM orders
            WHERE order_id = v_oid;

            IF v_status IN ('paid', 'shipped', 'completed') THEN
                RAISE EXCEPTION
                    'order % berstatus % — item tidak boleh %',
                    v_oid,
                    v_status,
                    CASE
                        WHEN TG_OP = 'DELETE' THEN 'dihapus'
                        ELSE 'diubah'
                    END;
            END IF;

            IF TG_OP = 'DELETE' THEN
                RETURN OLD;
            END IF;

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_guard_payment_amount()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            IF NEW.amount IS NOT NULL AND NEW.amount <= 0 THEN
                RAISE EXCEPTION 'nominal pembayaran tidak boleh <= 0';
            END IF;

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_guard_price_positive()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            RAISE EXCEPTION 'harga produk tidak boleh negatif';
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_guard_username()
        RETURNS trigger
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
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_guard_wishlist_dup()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            IF EXISTS (
                SELECT 1
                FROM wishlist w
                WHERE w.user_id = NEW.user_id
                  AND w.product_id = NEW.product_id
            ) THEN
                RAISE NOTICE
                    'produk sudah ada di wishlist, baris duplikat dilewati';

                RETURN NULL;
            END IF;

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_log_consignment_status()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            IF NEW.status IS DISTINCT FROM OLD.status THEN
                INSERT INTO consignment_status_log
                    (consignment_id, old_status, new_status)
                VALUES
                    (OLD.consignment_id, OLD.status, NEW.status);
            END IF;

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_log_login()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            INSERT INTO login_log (user_id, login_at)
            VALUES (NEW.user_id, NEW.last_login);

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_log_order_status()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            IF NEW.status IS DISTINCT FROM OLD.status THEN
                INSERT INTO order_status_log
                    (order_id, old_status, new_status)
                VALUES
                    (OLD.order_id, OLD.status, NEW.status);
            END IF;

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_log_payment()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            INSERT INTO payment_log
                (payment_id, order_id, old_status, new_status, amount)
            VALUES (
                NEW.payment_id,
                NEW.order_id,
                CASE
                    WHEN TG_OP = 'INSERT' THEN NULL
                    ELSE OLD.status
                END,
                NEW.status,
                NEW.amount
            );

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_log_price_history()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            INSERT INTO price_history
                (product_id, old_price, new_price)
            VALUES
                (OLD.product_id, OLD.price, NEW.price);

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_order_total(p_order_id integer)
        RETURNS numeric
        LANGUAGE plpgsql STABLE SECURITY DEFINER
        SET search_path TO 'public'
        AS $_$
        DECLARE
            v_col text;
            v_total numeric;
        BEGIN
            v_col := public.fn_pick_col(
                'order_items',
                ARRAY['price_at_purchase', 'price', 'harga', 'unit_price']
            );

            EXECUTE format(
                'SELECT COALESCE(SUM(qty * %I), 0) FROM order_items WHERE order_id = $1',
                v_col
            )
            INTO v_total
            USING p_order_id;

            RETURN v_total;
        END;
        $_$;

        CREATE OR REPLACE FUNCTION public.fn_payment_paid()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            IF NEW.status = 'paid'
               AND OLD.status IS DISTINCT FROM 'paid'
            THEN
                INSERT INTO points_ledger
                    (user_id, order_id, change_amount, type)
                SELECT
                    o.user_id,
                    o.order_id,
                    FLOOR(o.subtotal / 1000)::int,
                    'earn'
                FROM orders o
                WHERE o.order_id = NEW.order_id;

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

                UPDATE consignments cs
                SET status = 'awaiting_ship'
                WHERE cs.consignment_id IN (
                    SELECT oi.consignment_id
                    FROM order_items oi
                    WHERE oi.order_id = NEW.order_id
                      AND oi.consignment_id IS NOT NULL
                );
            END IF;

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_pick_col(
            p_table text,
            p_candidates text[]
        )
        RETURNS text
        LANGUAGE plpgsql STABLE SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        DECLARE
            v_col text;
        BEGIN
            SELECT column_name
            INTO v_col
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = p_table
              AND column_name = ANY (p_candidates)
            ORDER BY array_position(p_candidates, column_name)
            LIMIT 1;

            IF v_col IS NULL THEN
                RAISE EXCEPTION
                    'kolom untuk % tidak ketemu, cek kandidat: %',
                    p_table, p_candidates;
            END IF;

            RETURN v_col;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_recalc_order_total()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        DECLARE
            v_oid integer;
        BEGIN
            v_oid := COALESCE(NEW.order_id, OLD.order_id);

            UPDATE orders
            SET total = public.fn_order_total(v_oid) + shipping_cost
            WHERE order_id = v_oid;

            RETURN NULL;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_redeem_guard()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        DECLARE
            bal integer;
        BEGIN
            IF NEW.type = 'redeem' THEN
                SELECT COALESCE(SUM(change_amount), 0)
                INTO bal
                FROM points_ledger
                WHERE user_id = NEW.user_id;

                IF bal + NEW.change_amount < 0 THEN
                    RAISE EXCEPTION
                        'Saldo poin tidak cukup (saldo: %)', bal;
                END IF;
            END IF;

            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_restore_order_stock(
            p_order_id integer
        )
        RETURNS integer
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        DECLARE
            r record;
            v_n integer := 0;
        BEGIN
            FOR r IN
                SELECT product_id, qty
                FROM order_items
                WHERE order_id = p_order_id
            LOOP
                UPDATE products
                SET
                    stock = stock + r.qty,
                    sold_count = GREATEST(sold_count - r.qty, 0)
                WHERE product_id = r.product_id;

                INSERT INTO stock_movements
                    (product_id, user_id, change_type, qty, reference_note)
                SELECT
                    r.product_id,
                    o.user_id,
                    'cancel_restore',
                    r.qty,
                    'restore stok order ' || p_order_id
                FROM orders o
                WHERE o.order_id = p_order_id;

                v_n := v_n + 1;
            END LOOP;

            RETURN v_n;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_stock_out()
        RETURNS trigger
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
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_touch_updated_at()
        RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
        BEGIN
            NEW.updated_at := now();
            RETURN NEW;
        END;
        $$;

        CREATE OR REPLACE FUNCTION public.fn_user_point_balance(p_user_id integer)
        RETURNS numeric
        LANGUAGE sql STABLE SECURITY DEFINER
        SET search_path TO 'public'
        AS $$
            SELECT COALESCE(SUM(change_amount), 0)
            FROM points_ledger
            WHERE user_id = p_user_id;
        $$;

        SQL);
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DROP FUNCTION IF EXISTS public.fn_user_point_balance(integer);
            DROP FUNCTION IF EXISTS public.fn_touch_updated_at();
            DROP FUNCTION IF EXISTS public.fn_stock_out();
            DROP FUNCTION IF EXISTS public.fn_restore_order_stock(integer);
            DROP FUNCTION IF EXISTS public.fn_redeem_guard();
            DROP FUNCTION IF EXISTS public.fn_recalc_order_total();
            DROP FUNCTION IF EXISTS public.fn_pick_col(text, text[]);
            DROP FUNCTION IF EXISTS public.fn_payment_paid();
            DROP FUNCTION IF EXISTS public.fn_order_total(integer);
            DROP FUNCTION IF EXISTS public.fn_log_price_history();
            DROP FUNCTION IF EXISTS public.fn_log_payment();
            DROP FUNCTION IF EXISTS public.fn_log_order_status();
            DROP FUNCTION IF EXISTS public.fn_log_login();
            DROP FUNCTION IF EXISTS public.fn_log_consignment_status();
            DROP FUNCTION IF EXISTS public.fn_guard_wishlist_dup();
            DROP FUNCTION IF EXISTS public.fn_guard_username();
            DROP FUNCTION IF EXISTS public.fn_guard_price_positive();
            DROP FUNCTION IF EXISTS public.fn_guard_payment_amount();
            DROP FUNCTION IF EXISTS public.fn_guard_order_items_locked();
            DROP FUNCTION IF EXISTS public.fn_guard_order_item();
            DROP FUNCTION IF EXISTS public.fn_guard_delete_product();
            DROP FUNCTION IF EXISTS public.fn_guard_consignment_transition();
            DROP FUNCTION IF EXISTS public.fn_bump_sold_count();
            DROP FUNCTION IF EXISTS public.fn_audit_row();
        SQL);
    }
};
