<?php
// Test script to verify login/logout flow
require_once '/xampp/htdocs/kaso-solve/backend/config.php';

echo "Testing Login/Logout Flow\n";
echo "==========================\n\n";

// Test 1: Check users table
echo "1. Checking users table...\n";
$stmt = $pdo->query("SELECT id, name, profile_picture FROM users LIMIT 3");
$users = $stmt->fetchAll();
foreach ($users as $u) {
    echo "   - User: {$u['name']}, Profile Pic: {$u['profile_picture']}\n";
}
echo "\n";

// Test 2: Check password verification
echo "2. Checking password verification...\n";
$stmt = $pdo->prepare("SELECT id, name, password FROM users WHERE name = ?");
$stmt->execute(['ishi291']);
$user = $stmt->fetch();
if ($user) {
    echo "   - User found: {$user['name']}\n";
    $verified = password_verify('password', $user['password']);
    echo "   - Password 'password' verification: " . ($verified ? "CORRECT" : "INCORRECT") . "\n";
}
echo "\n";

// Test 3: Check profile picture directory
echo "3. Checking profile picture directory...\n";
$upload_dir = '/xampp/htdocs/kaso-solve/backend/uploads/profile_pictures/';
if (is_dir($upload_dir)) {
    echo "   - Directory exists: YES\n";
    $files = array_diff(scandir($upload_dir), ['.', '..']);
    echo "   - Files: " . count($files) . "\n";
}
echo "\n";

echo "All tests completed!\n";
