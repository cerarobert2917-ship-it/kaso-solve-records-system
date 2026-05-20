<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    private function getNameColumn(): string
    {
        $columns = DB::select("SHOW COLUMNS FROM admins LIKE 'name'");
        return count($columns) > 0 ? 'name' : 'name';
    }

    public function profile(Request $request)
    {
        $userId = session('user_id');
        $user   = DB::table('admins')->find($userId);

        if (!$user) return response()->json(['success' => false, 'error' => 'User not found'], 404);

        $col = $this->getNameColumn();

        return response()->json([
            'success' => true,
            'user'    => [
                'id'                  => $user->id,
                'name'                => $user->$col ?? '',
                'email'               => $user->email ?? '',
                'barangay_name'       => $user->barangay_name ?? '',
                'contact_number'      => $user->contact_number ?? '',
                'system_email'        => $user->system_email ?? '',
                'profile_picture_url' => $user->profile_picture ?? '',
            ],
        ]);
    }

    public function update(Request $request)
    {
        $userId     = session('user_id');
        $updateType = $request->input('update_type', 'profile');
        $col        = $this->getNameColumn();

        if ($updateType === 'profile') {
            $data = [];

            if ($request->filled('name'))  $data[$col] = $request->input('name');
            if ($request->filled('email')) $data['email'] = $request->input('email');

            // Handle profile picture upload
            if ($request->hasFile('profile_picture') && $request->file('profile_picture')->isValid()) {
                $file     = $request->file('profile_picture');
                $filename = 'profile_' . $userId . '_' . time() . '.' . $file->getClientOriginalExtension();
                $dir      = storage_path('app/uploads/profile_pictures');
                if (!is_dir($dir)) mkdir($dir, 0775, true);
                $file->move($dir, $filename);
                $data['profile_picture'] = 'uploads/profile_pictures/' . $filename;
            }

            // Password change — only if current_password is provided
            $currentPwd = $request->input('current_password', '');
            $newPwd     = $request->input('new_password', '');
            if (!empty($currentPwd) && !empty($newPwd)) {
                $user = DB::table('admins')->find($userId);
                if (!Hash::check($currentPwd, $user->password)) {
                    return response()->json(['success' => false, 'error' => 'Current password is incorrect.']);
                }
                $data['password'] = Hash::make($newPwd);
            }

            if (!empty($data)) {
                DB::table('admins')->where('id', $userId)->update($data);
            }

            return response()->json(['success' => true, 'message' => 'Profile updated successfully!']);
        }

        if ($updateType === 'system') {
            // Only update columns that exist in the table
            $existingCols = DB::select("SHOW COLUMNS FROM admins");
            $colNames     = array_column($existingCols, 'Field');
            $systemData   = [];

            $fields = ['barangay_name', 'contact_number', 'system_email'];
            foreach ($fields as $field) {
                if (in_array($field, $colNames)) {
                    $systemData[$field] = $request->input($field, '');
                }
            }

            if (!empty($systemData)) {
                DB::table('admins')->where('id', $userId)->update($systemData);
            }

            return response()->json(['success' => true, 'message' => 'System settings saved!']);
        }

        return response()->json(['success' => false, 'error' => 'Invalid update type.']);
    }
}
