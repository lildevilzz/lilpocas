<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = Auth::guard('web')->user() ?? $request->user();

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized.'
            ], 401);
        }

        if (!in_array($user->role_id, $roles)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Forbidden. Anda tidak memiliki akses.'
            ], 403);
        }

        return $next($request);
    }
}