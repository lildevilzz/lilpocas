<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;

class MasterDataController extends Controller
{
    // Daftar master data untuk form ajukan titipan (hanya baca)
    public function index()
    {
        $members = DB::table('members')
            ->select('member_id', 'group_id', 'stage_name', 'full_name', 'status')
            ->orderBy('member_id')
            ->get();

        $eras = DB::table('eras')
            ->select('era_id', 'group_id', 'era_name', 'release_year')
            ->orderBy('era_id')
            ->get();

        $categories = DB::table('categories')
            ->select('category_id', 'category_name')
            ->orderBy('category_id')
            ->get();

        return response()->json([
            'members'    => $members,
            'eras'       => $eras,
            'categories' => $categories,
        ]);
    }
}