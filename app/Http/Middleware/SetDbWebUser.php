<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class SetDbWebUser
{
    public function handle(Request $request, Closure $next): Response
    {
        // Pastikan setiap request dimulai dari koneksi guest.
        DB::setDefaultConnection('pgsql_guest');

        $connection = 'pgsql_guest';
        $webUserSet = false;

        try {
            $user = $request->user();

            if ($user) {
                $map = [
                    1 => 'pgsql_buyer',
                    2 => 'pgsql_seller',
                    3 => 'pgsql_admin',
                    4 => 'pgsql_warehouse',
                ];

                $connection = $map[$user->role_id] ?? 'pgsql_guest';

                DB::setDefaultConnection($connection);

                DB::connection($connection)->select(
                    "select set_config('app.web_user', ?, false)",
                    [$user->username]
                );

                $webUserSet = true;
            }

            return $next($request);

        } finally {
            if ($webUserSet) {
                DB::connection($connection)->select(
                    "select set_config('app.web_user', '', false)"
                );
            }

            // Kembalikan koneksi default setelah request selesai.
            DB::setDefaultConnection('pgsql_guest');
        }
    }
}
