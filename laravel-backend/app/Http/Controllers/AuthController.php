<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // Detect whether admins table uses 'name' or 'username' column
    private function getNameColumn(): string
    {
        $columns = DB::select("SHOW COLUMNS FROM admins LIKE 'name'");
        return count($columns) > 0 ? 'name' : 'username';
    }

    public function login(Request $request)
    {
        $username = $request->input('username', '');
        $password = $request->input('password', '');

        if (empty($username) || empty($password)) {
            return response()->json(['success' => false, 'error' => 'empty_fields']);
        }

        $col  = $this->getNameColumn();
        $user = DB::table('admins')->where($col, $username)->first();

        if ($user && Hash::check($password, $user->password)) {
            session(['user_id' => $user->id, 'username' => $user->$col]);
            return response()->json(['success' => true, 'user' => [
                'id'    => $user->id,
                'name'  => $user->$col,
                'email' => $user->email ?? '',
            ]]);
        }

        return response()->json(['success' => false, 'error' => 'invalid_credentials']);
    }

    public function register(Request $request)
    {
        $name    = $request->input('username', '');
        $email   = $request->input('email', '');
        $password = $request->input('password', '');
        $confirm  = $request->input('confirm_password', '');

        if (empty($name) || empty($email) || empty($password) || empty($confirm)) {
            return response()->json(['success' => false, 'error' => 'empty_fields']);
        }
        if ($password !== $confirm) {
            return response()->json(['success' => false, 'error' => 'password_mismatch']);
        }

        $col    = $this->getNameColumn();
        $exists = DB::table('admins')->where($col, $name)->orWhere('email', $email)->exists();
        if ($exists) {
            return response()->json(['success' => false, 'error' => 'user_exists']);
        }

        $id = DB::table('admins')->insertGetId([
            $col         => $name,
            'email'      => $email,
            'password'   => Hash::make($password),
            'created_at' => now(),
        ]);

        session(['user_id' => $id, 'username' => $name]);
        return response()->json(['success' => true]);
    }

    public function logout(Request $request)
    {
        session()->flush();
        return response()->json(['success' => true]);
    }

    public function check(Request $request)
    {
        if (session()->has('user_id')) {
            return response()->json(['authenticated' => true, 'user_id' => session('user_id')]);
        }
        return response()->json(['authenticated' => false], 401);
    }
}