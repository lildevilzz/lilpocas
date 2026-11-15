<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class RedeemController extends Controller
{
    // GET /api/points -> saldo, riwayat poin, dan daftar reward milik buyer yang login
    public function index()
    {
        $uid = Auth::id();

        $balance = (int) DB::table('points_ledger')
            ->where('user_id', $uid)
            ->sum('change_amount');

        $history = DB::table('points_ledger as p')
            ->leftJoin('rewards as r', 'r.reward_id', '=', 'p.reward_id')
            ->where('p.user_id', $uid)
            ->orderByDesc('p.created_at')
            ->orderByDesc('p.ledger_id')
            ->get(['p.ledger_id', 'p.order_id', 'p.change_amount', 'p.type', 'p.created_at', 'r.reward_name']);

        $rewards = DB::table('rewards')
            ->orderBy('reward_id')
            ->get(['reward_id', 'reward_name', 'points_cost', 'stock', 'image_url', 'label_code', 'description']);

        return response()->json([
            'status' => 'success',
            'data'   => [
                'balance' => $balance,
                'history' => $history,
                'rewards' => $rewards,
            ],
        ]);
    }

    // POST /api/redeem -> tukar poin dengan 1 reward
    public function store(Request $request)
    {
        $data = $request->validate([
            'reward_id' => 'required|integer',
            'address'   => 'required|string|max:200',
            'city'      => 'required|string|max:80',
        ]);

        $uid = Auth::id();

        try {
            $res = DB::transaction(function () use ($uid, $data) {
                // kunci baris user supaya dua tukar bersamaan diproses berurutan
                $user = DB::table('users')->where('user_id', $uid)->lockForUpdate()->first();
                $reward = DB::table('rewards')->where('reward_id', $data['reward_id'])->lockForUpdate()->first();

                if (!$reward) {
                    return [404, 'Reward tidak ditemukan.', null];
                }
                if ((int) $reward->stock < 1) {
                    return [422, 'Stok reward habis.', null];
                }
                if (!$user) {
                    return [422, 'User tidak ditemukan.', null];
                }

                $balance = (int) DB::table('points_ledger')->where('user_id', $uid)->sum('change_amount');
                $cost = (int) $reward->points_cost;
                if ($balance < $cost) {
                    return [422, 'Poin tidak cukup (saldo: ' . $balance . ', butuh: ' . $cost . ').', null];
                }

                DB::table('points_ledger')->insert([
                    'user_id'       => $uid,
                    'reward_id'     => $reward->reward_id,
                    'change_amount' => -$cost,
                    'type'          => 'redeem',
                ]);

                DB::table('rewards')->where('reward_id', $reward->reward_id)->decrement('stock');

                $claim = 'RW-' . strtoupper(Str::random(8));
                DB::table('shipments')->insert([
                    'user_id'    => $uid,
                    'reward_id'  => $reward->reward_id,
                    'claim_code' => $claim,
                    'address'    => $data['address'],
                    'city'       => $data['city'],
                    'country'    => 'Indonesia',
                ]);

                return [201, 'Penukaran berhasil! Hadiah akan dikemas gudang.', [
                    'claim_code'  => $claim,
                    'reward_name' => $reward->reward_name,
                    'balance'     => $balance - $cost,
                ]];
            });
        } catch (\Throwable $e) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Penukaran gagal, coba lagi.',
            ], 500);
        }

        [$code, $message, $out] = $res;

        return response()->json([
            'status'  => $code === 201 ? 'success' : 'error',
            'message' => $message,
            'data'    => $out,
        ], $code);
    }
}