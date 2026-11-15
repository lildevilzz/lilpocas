<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class BuyerPointController extends Controller
{
    public function index()
    {
        $row = DB::table('v_user_points')
            ->where('user_id', Auth::id())
            ->first(['point_balance']);

        return response()->json([
            'status' => 'success',
            'data'   => ['point_balance' => (int) ($row->point_balance ?? 0)],
        ]);
    }
}