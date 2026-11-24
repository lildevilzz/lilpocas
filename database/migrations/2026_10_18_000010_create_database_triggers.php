
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'

            CREATE TRIGGER trg_audit_products
            AFTER INSERT OR DELETE OR UPDATE ON public.products
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_audit_row();

            CREATE TRIGGER trg_bump_sold_count
            AFTER INSERT ON public.order_items
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_bump_sold_count();

            CREATE TRIGGER trg_guard_consignment_transition
            BEFORE UPDATE OF status ON public.consignments
            FOR EACH ROW
            WHEN (NEW.status IS DISTINCT FROM OLD.status)
            EXECUTE FUNCTION public.fn_guard_consignment_transition();

            CREATE TRIGGER trg_guard_delete_product
            BEFORE DELETE ON public.products
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_guard_delete_product();

            CREATE TRIGGER trg_guard_order_item
            BEFORE INSERT ON public.order_items
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_guard_order_item();

            CREATE TRIGGER trg_guard_order_items_locked
            BEFORE DELETE OR UPDATE ON public.order_items
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_guard_order_items_locked();

            CREATE TRIGGER trg_guard_payment_amount
            BEFORE INSERT OR UPDATE ON public.payments
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_guard_payment_amount();

            CREATE TRIGGER trg_guard_price_positive
            BEFORE INSERT OR UPDATE ON public.products
            FOR EACH ROW
            WHEN (NEW.price < 0)
            EXECUTE FUNCTION public.fn_guard_price_positive();

            CREATE TRIGGER trg_guard_username
            BEFORE INSERT OR UPDATE ON public.users
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_guard_username();

            CREATE TRIGGER trg_guard_wishlist_dup
            BEFORE INSERT ON public.wishlist
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_guard_wishlist_dup();

            CREATE TRIGGER trg_log_consignment_status
            AFTER UPDATE OF status ON public.consignments
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_log_consignment_status();

            CREATE TRIGGER trg_log_login
            BEFORE UPDATE OF last_login ON public.users
            FOR EACH ROW
            WHEN (NEW.last_login IS DISTINCT FROM OLD.last_login)
            EXECUTE FUNCTION public.fn_log_login();

            CREATE TRIGGER trg_log_order_status
            AFTER UPDATE OF status ON public.orders
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_log_order_status();

            CREATE TRIGGER trg_log_payment
            AFTER INSERT OR UPDATE ON public.payments
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_log_payment();

            CREATE TRIGGER trg_log_price_history
            BEFORE UPDATE OF price ON public.products
            FOR EACH ROW
            WHEN (NEW.price IS DISTINCT FROM OLD.price)
            EXECUTE FUNCTION public.fn_log_price_history();

            CREATE TRIGGER trg_payment_paid
            AFTER UPDATE ON public.payments
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_payment_paid();

            CREATE TRIGGER trg_recalc_order_total
            AFTER INSERT OR DELETE OR UPDATE ON public.order_items
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_recalc_order_total();

            CREATE TRIGGER trg_redeem_guard
            BEFORE INSERT ON public.points_ledger
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_redeem_guard();

            CREATE TRIGGER trg_stock_out
            AFTER INSERT ON public.order_items
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_stock_out();

            CREATE TRIGGER trg_touch_consignments
            BEFORE UPDATE ON public.consignments
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_touch_updated_at();

            CREATE TRIGGER trg_touch_orders
            BEFORE UPDATE ON public.orders
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_touch_updated_at();

            CREATE TRIGGER trg_touch_payments
            BEFORE UPDATE ON public.payments
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_touch_updated_at();

            CREATE TRIGGER trg_touch_products
            BEFORE UPDATE ON public.products
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_touch_updated_at();

            CREATE TRIGGER trg_touch_rewards
            BEFORE UPDATE ON public.rewards
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_touch_updated_at();

            CREATE TRIGGER trg_touch_users
            BEFORE UPDATE ON public.users
            FOR EACH ROW
            EXECUTE FUNCTION public.fn_touch_updated_at();

        SQL);
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'

            DROP TRIGGER IF EXISTS trg_touch_users ON public.users;
            DROP TRIGGER IF EXISTS trg_touch_rewards ON public.rewards;
            DROP TRIGGER IF EXISTS trg_touch_products ON public.products;
            DROP TRIGGER IF EXISTS trg_touch_payments ON public.payments;
            DROP TRIGGER IF EXISTS trg_touch_orders ON public.orders;
            DROP TRIGGER IF EXISTS trg_touch_consignments ON public.consignments;
            DROP TRIGGER IF EXISTS trg_stock_out ON public.order_items;
            DROP TRIGGER IF EXISTS trg_redeem_guard ON public.points_ledger;
            DROP TRIGGER IF EXISTS trg_recalc_order_total ON public.order_items;
            DROP TRIGGER IF EXISTS trg_payment_paid ON public.payments;
            DROP TRIGGER IF EXISTS trg_log_price_history ON public.products;
            DROP TRIGGER IF EXISTS trg_log_payment ON public.payments;
            DROP TRIGGER IF EXISTS trg_log_order_status ON public.orders;
            DROP TRIGGER IF EXISTS trg_log_login ON public.users;
            DROP TRIGGER IF EXISTS trg_log_consignment_status ON public.consignments;
            DROP TRIGGER IF EXISTS trg_guard_wishlist_dup ON public.wishlist;
            DROP TRIGGER IF EXISTS trg_guard_username ON public.users;
            DROP TRIGGER IF EXISTS trg_guard_price_positive ON public.products;
            DROP TRIGGER IF EXISTS trg_guard_payment_amount ON public.payments;
            DROP TRIGGER IF EXISTS trg_guard_order_items_locked ON public.order_items;
            DROP TRIGGER IF EXISTS trg_guard_order_item ON public.order_items;
            DROP TRIGGER IF EXISTS trg_guard_delete_product ON public.products;
            DROP TRIGGER IF EXISTS trg_guard_consignment_transition ON public.consignments;
            DROP TRIGGER IF EXISTS trg_bump_sold_count ON public.order_items;
            DROP TRIGGER IF EXISTS trg_audit_products ON public.products;

        SQL);
    }
};
