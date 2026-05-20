<?php
session_start();
require_once 'config.php';

$client_id = '462300796077-gjtiduu4r7gc8p6ruov5qnbrdjko08oo.apps.googleusercontent.com';
$client_secret = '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';

if (isset($_GET['error'])) {
    header('Location: /kaso-solve/frontend/login');
    exit();
}

if (!isset($_GET['code']) || !isset($_GET['state']) || !isset($_SESSION['oauth_state']) || $_GET['state'] !== $_SESSION['oauth_state']) {
    header('Location: /kaso-solve/frontend/login');
    exit();
}

$code = $_GET['code'];

$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443) ? "https://" : "http://";
$domainName = $_SERVER['HTTP_HOST'];
$basePath = rtrim(dirname($_SERVER['PHP_SELF']), '/\\');
$redirect_uri = $protocol . $domainName . $basePath . '/google_callback.php';

// Exchange code for token
$token_url = 'https://oauth2.googleapis.com/token';
$post_data = [
    'client_id'     => $client_id,
    'client_secret' => $client_secret,
    'code'          => $code,
    'grant_type'    => 'authorization_code',
    'redirect_uri'  => $redirect_uri
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $token_url);
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($post_data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
$response = curl_exec($ch);
curl_close($ch);

$token_data = json_decode($response, true);

if (isset($token_data['error']) || !isset($token_data['access_token'])) {
    header('Location: /kaso-solve/frontend/login');
    exit();
}

$access_token = $token_data['access_token'];

// Get user info from Google
$userinfo_url = 'https://www.googleapis.com/oauth2/v2/userinfo';
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $userinfo_url);
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer $access_token"]);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
$response = curl_exec($ch);
curl_close($ch);

$user_info = json_decode($response, true);

if (!isset($user_info['email'])) {
    header('Location: /kaso-solve/frontend/login');
    exit();
}

$email       = $user_info['email'];
$google_name = $user_info['name'] ?? '';
$username    = explode('@', $email)[0];

// ── Detect whether admins table uses 'name' or 'username' column ──
$col = 'username'; // default
try {
    $check = $pdo->query("SHOW COLUMNS FROM admins LIKE 'name'");
    if ($check && $check->fetch()) {
        $col = 'name';
    }
} catch (Exception $e) {
    $col = 'username';
}

// Check if user already exists by email
$stmt = $pdo->prepare("SELECT id, $col AS display_name FROM admins WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if ($user) {
    // Existing user — log them in
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['display_name'];
} else {
    // New user — create account

    // Make sure username is unique
    $stmt = $pdo->prepare("SELECT id FROM admins WHERE $col = ?");
    $stmt->execute([$username]);
    if ($stmt->fetch()) {
        $username = $username . '_' . rand(100, 999);
    }

    $dummy_password = password_hash(bin2hex(random_bytes(16)), PASSWORD_DEFAULT);

    $stmt = $pdo->prepare("INSERT INTO admins ($col, email, password) VALUES (?, ?, ?)");
    if ($stmt->execute([$username, $email, $dummy_password])) {
        $_SESSION['user_id']  = $pdo->lastInsertId();
        $_SESSION['username'] = $username;
    } else {
        header('Location: /kaso-solve/frontend/login?error=google_create_failed');
        exit();
    }
}

// Also create a Laravel session so the React frontend (port 3001) stays logged in
$laravel_url = 'http://localhost:8000/api/google-login';
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $laravel_url);
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query(['user_id' => $_SESSION['user_id']]));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt_array($ch, [
    CURLOPT_COOKIEJAR  => sys_get_temp_dir() . '/laravel_cookie.txt',
    CURLOPT_COOKIEFILE => sys_get_temp_dir() . '/laravel_cookie.txt',
]);
curl_exec($ch);
curl_close($ch);

// Redirect to the React frontend dashboard
header('Location: http://localhost:3001/kaso-solve/frontend/?google_login=1');
exit();
?>