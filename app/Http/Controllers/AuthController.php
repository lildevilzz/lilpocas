<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'username' => 'required|string|max:50|unique:users,username',
            'email' => 'required|email|max:100|unique:users,email',
            'password' => 'required|string|min:6',
            'full_name' => 'required|string|max:100',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:50',
            'province' => 'nullable|string|max:50',
            'postal_code' => 'nullable|string|max:10',
        ]);

        $customerRoleId = DB::table('roles')
            ->where('role_name', 'buyer')
            ->value('role_id');

        if (!$customerRoleId) {
            return response()->json([
                'status' => 'error',
                'message' => 'Role customer tidak ditemukan.'
            ], 500);
        }

        $user = User::create([
            'username' => $validated['username'],
            'role_id' => $customerRoleId,
            'full_name' => $validated['full_name'],
            'email' => $validated['email'],
            'password_hash' => Hash::make($validated['password']),
            'phone' => $validated['phone'] ?? null,
            'address' => $validated['address'] ?? null,
            'city' => $validated['city'] ?? null,
            'province' => $validated['province'] ?? null,
            'postal_code' => $validated['postal_code'] ?? null,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Akun berhasil dibuat.',
            'data' => [
                'user_id' => $user->user_id,
                'username' => $user->username,
                'full_name' => $user->full_name,
                'email' => $user->email,
            ]
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'login' => 'required|string',
            'password' => 'required|string',
        ]);

        $user = User::where('username', $request->login)
            ->orWhere('email', $request->login)
            ->first();

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'Username/email atau password salah.'
            ], 401);
        }

        $hash = $user->password_hash;
        if (str_starts_with($hash, '$2a$') || str_starts_with($hash, '$2b$')) {
            $hash = '$2y$' . substr($hash, 4);
        }

        if (!Hash::check($request->password, $hash)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Username/email atau password salah.'
            ], 401);
        }

        Auth::login($user);
        $request->session()->regenerate();

        DB::select("select set_config('app.web_user', ?, false)", [$user->username]);
        try {
            DB::table('users')
                ->where('user_id', $user->user_id)
                ->update(['last_login' => now()]);
        } finally {
            DB::select("select set_config('app.web_user', '', false)");
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Login berhasil.',
            'data' => [
                'user_id' => $user->user_id,
                'username' => $user->username,
                'role_id' => $user->role_id,
                'full_name' => $user->full_name,
                'email' => $user->email,
                'city' => $user->city,
            ]
        ]);
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'status' => 'success',
            'message' => 'Logout berhasil.'
        ]);
    }
}