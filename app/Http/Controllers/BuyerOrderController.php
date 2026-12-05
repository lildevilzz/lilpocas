<?php

namespace App\Http\Controllers;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class BuyerOrderController extends Controller
{
    private const REUPLOAD_HOURS = 2;
    private const REUPLOAD_DELAY_MINUTES = 30;

    public function index()
    {
        // BEGIN TRANSACTION
        DB::beginTransaction();

        try {
            // Menggunakan snapshot yang konsisten untuk seluruh SELECT
            DB::statement(
                'SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY'
            );

            $orders = DB::table('orders')
                ->where('user_id', Auth::id())
                ->orderByDesc('order_id')
                ->get([
                    'order_id',
                    'status',
                    'total',
                    'created_at',
                ]);

            $data = [];

            $currentTime = now();

            foreach ($orders as $o) {
                $pay = DB::table('payments')
                    ->where('order_id', $o->order_id)
                    ->orderByDesc('payment_id')
                    ->first([
                        'status',
                        'verified_at',
                    ]);

                $names = DB::table('order_items as oi')
                    ->join(
                        'products as p',
                        'p.product_id',
                        '=',
                        'oi.product_id'
                    )
                    ->where('oi.order_id', $o->order_id)
                    ->pluck('p.product_name')
                    ->all();

                $state = null;
                $openAt = null;
                $deadline = null;

                if (
                    $o->status === 'pending'
                    && $pay
                    && $pay->status === 'failed'
                    && $pay->verified_at
                ) {
                    $rejected = Carbon::parse($pay->verified_at);

                    $open = $rejected->copy()
                        ->addMinutes(self::REUPLOAD_DELAY_MINUTES);

                    $dead = $rejected->copy()
                        ->addHours(self::REUPLOAD_HOURS);

                    $openAt = $open->format('H:i');
                    $deadline = $dead->format('H:i');

                    if ($currentTime->greaterThan($dead)) {
                        $state = 'expired';
                    } elseif ($currentTime->lessThan($open)) {
                        $state = 'wait';
                    } else {
                        $state = 'open';
                    }
                }

                $data[] = [
                    'order_id'          => (int) $o->order_id,
                    'status'            => $o->status,
                    'total'             => (int) $o->total,
                    'created_at'        => $o->created_at,
                    'items'              => $names,
                    'payment_status'     => $pay->status ?? null,
                    'reupload_state'     => $state,
                    'reupload_open_at'   => $openAt,
                    'reupload_deadline'  => $deadline,
                ];
            }

            // COMMIT
            DB::commit();

            return response()->json([
                'status' => 'success',
                'data' => $data,
            ]);

        } catch (\Throwable $e) {
            // ROLLBACK
            if (DB::transactionLevel() > 0) {
                DB::rollBack();
            }

            throw $e;
        }
    }
}
