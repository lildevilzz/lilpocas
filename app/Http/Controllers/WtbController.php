<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class WtbController extends Controller
{
    // POST /api/wtb -> buyer kirim request WTB (status otomatis 'open')
    public function store(Request $request)
    {
        $data = $request->validate([
            'member'  => 'nullable|string|max:30',
            'era'     => 'nullable|string|max:80',
            'version' => 'nullable|string|max:80',
            'budget'  => 'nullable|numeric|min:0|max:99999999',
            'note'    => 'nullable|string|max:200',
        ]);

        $era     = trim($data['era'] ?? '');
        $version = trim($data['version'] ?? '');
        $note    = trim($data['note'] ?? '');
        $member  = trim($data['member'] ?? '');

        if ($era === '' && $version === '' && $note === '') {
            return response()->json([
                'status'  => 'error',
                'message' => 'Isi minimal era, versi, atau catatan.',
            ], 422);
        }

        // member_id boleh kosong (mis. OT7 tidak ada di tabel members)
        $memberId = $member !== ''
            ? DB::table('members')->where('stage_name', $member)->value('member_id')
            : null;

        $parts = array_filter([$member, $era, $version, $note], function ($v) {
            return $v !== '';
        });
        $desc = Str::limit(implode(' - ', $parts), 255, '');

        $id = DB::table('buy_requests')->insertGetId([
            'user_id'          => Auth::id(),
            'item_description' => $desc,
            'member_id'        => $memberId,
            'budget_max'       => ($data['budget'] ?? null) !== null ? $data['budget'] : null,
        ], 'buy_request_id');

        return response()->json([
            'status' => 'success',
            'data'   => ['buy_request_id' => $id],
        ], 201);
    }

    // GET /api/wtb -> daftar request milik buyer yang login
    public function index()
    {
        $rows = DB::table('buy_requests')
            ->where('user_id', Auth::id())
            ->orderByDesc('created_at')
            ->get(['buy_request_id', 'item_description', 'budget_max', 'status', 'created_at']);

        return response()->json(['status' => 'success', 'data' => $rows]);
    }

    // GET /api/admin/wtb -> semua request (khusus admin)
    public function adminIndex()
    {
        $rows = DB::table('buy_requests as b')
            ->join('users as u', 'u.user_id', '=', 'b.user_id')
            ->orderByDesc('b.created_at')
            ->get([
                'b.buy_request_id', 'u.username', 'u.phone',
                'b.item_description', 'b.budget_max', 'b.status', 'b.created_at',
            ]);

        return response()->json(['status' => 'success', 'data' => $rows]);
    }
}