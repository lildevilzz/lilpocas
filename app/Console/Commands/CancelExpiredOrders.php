<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class CancelExpiredOrders extends Command
{
    protected $signature = 'orders:cancel-expired {--dry-run}';
    protected $description = 'Batalkan order pending yang tidak dibayar lewat 2 jam dan kembalikan stok';

    private const HOURS = 2;

    public function handle()
    {
        $dry   = (bool) $this->option('dry-run');
        $limit = now()->subHours(self::HOURS);
        $total = 0;

        $ids = DB::table('orders')->where('status', 'pending')->pluck('order_id');

        foreach ($ids as $id) {
            DB::transaction(function () use ($id, $limit, $dry, &$total) {
                $order = DB::table('orders')->where('order_id', $id)->lockForUpdate()->first();
                if (!$order || $order->status !== 'pending') {
                    return;
                }

                $pay = DB::table('payments')
                    ->where('order_id', $id)
                    ->orderByDesc('payment_id')
                    ->first();

                $expired = false;
                if (!$pay || $pay->status === 'pending') {
                    $expired = Carbon::parse($order->created_at)->lte($limit);
                } elseif ($pay->status === 'failed') {
                    $expired = $pay->verified_at && Carbon::parse($pay->verified_at)->lte($limit);
                }

                if (!$expired) {
                    return;
                }

                $total++;
                $this->line(($dry ? '[DRY-RUN] ' : '') . 'Batalkan order #' . $id);

                if ($dry) {
                    return;
                }

                $items = DB::table('order_items')->where('order_id', $id)->get(['product_id', 'qty']);
                foreach ($items as $it) {
                    DB::table('products')
                        ->where('product_id', $it->product_id)
                        ->increment('stock', $it->qty);

                    DB::table('stock_movements')->insert([
                        'product_id'     => $it->product_id,
                        'user_id'        => $order->user_id,
                        'change_type'    => 'cancel_restore',
                        'qty'            => $it->qty,
                        'reference_note' => 'cancel order #' . $id,
                    ]);
                }

                if ($pay && $pay->status === 'pending') {
                    DB::table('payments')
                        ->where('payment_id', $pay->payment_id)
                        ->update(['status' => 'failed']);
                }

                DB::table('orders')->where('order_id', $id)->update(['status' => 'cancelled']);
            });
        }

        $this->info(($dry ? 'Akan dibatalkan: ' : 'Dibatalkan: ') . $total . ' order');
        return 0;
    }
}