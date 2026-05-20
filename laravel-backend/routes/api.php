<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CaseController;
use App\Http\Controllers\ScheduleController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\UserController;

// Public routes
Route::post('/login',    [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Protected routes
Route::middleware('auth.session')->group(function () {
    Route::post('/logout',    [AuthController::class, 'logout']);
    Route::get('/auth/check', [AuthController::class, 'check']);

    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::get('/cases',         [CaseController::class, 'index']);
    Route::post('/cases',        [CaseController::class, 'store']);
    Route::get('/cases/lookup',  [CaseController::class, 'lookup']);
    Route::get('/cases/{id}',    [CaseController::class, 'show']);
    Route::put('/cases/{id}',    [CaseController::class, 'update']);
    Route::delete('/cases/{id}', [CaseController::class, 'destroy']);

    Route::get('/schedules',         [ScheduleController::class, 'index']);
    Route::post('/schedules',        [ScheduleController::class, 'store']);
    Route::put('/schedules/{id}',    [ScheduleController::class, 'update']);
    Route::delete('/schedules/{id}', [ScheduleController::class, 'destroy']);

    Route::get('/documents',               [DocumentController::class, 'index']);
    Route::post('/documents',              [DocumentController::class, 'store']);
    Route::put('/documents/{id}',          [DocumentController::class, 'update']);
    Route::delete('/documents/{id}',       [DocumentController::class, 'destroy']);
    Route::get('/documents/{id}/download', [DocumentController::class, 'download']);

    Route::get('/reports', [ReportController::class, 'index']);

    Route::get('/user',         [UserController::class, 'profile']);
    Route::post('/user/update', [UserController::class, 'update']);
});


// Google OAuth callback — called by google_callback.php to create Laravel session
Route::post('/google-login', function(\Illuminate\Http\Request $req) {
    $userId = $req->input('user_id');
    if (!$userId) return response()->json(['success' => false, 'error' => 'No user_id'], 400);
    
    $user = \Illuminate\Support\Facades\DB::table('admins')->find($userId);
    if (!$user) return response()->json(['success' => false, 'error' => 'User not found'], 404);
    
    session(['user_id' => $user->id, 'username' => $user->name]);
    return response()->json(['success' => true, 'user_id' => $user->id]);
});


// Serve profile pictures
Route::get('/profile-picture', function(\Illuminate\Http\Request $req) {
    $path = storage_path('app/' . $req->query('path'));
    if (!file_exists($path)) return response('Not found', 404);
    $mime = mime_content_type($path) ?: 'image/jpeg';
    return response()->file($path, [
        'Content-Type' => $mime,
        'Cache-Control' => 'no-cache',
    ]);
});

Route::get('/witness-photo', function(\Illuminate\Http\Request $req) {
    $path = storage_path('app/' . $req->query('path'));
    if (!file_exists($path)) return response('Not found', 404);
    $mime = mime_content_type($path) ?: 'image/jpeg';
    return response()->file($path, ['Content-Type' => $mime]);
});