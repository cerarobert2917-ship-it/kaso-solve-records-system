<?php
// Direct test of login logic without HTTP headers
require_once 'config.php';

// Start session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Test credentials
$username = 'admin';
$password = 'admin123';

// Execute login logic
$stmt = $pdo->prepare("SELECT id, name, password FROM admins WHERE name = ?");
$stmt->execute([$username]);
$user = $stmt->fetch();

if ($user && password_verify($password, $user['password'])) {
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['name'];
    echo "LOGIN SUCCESS\n";
    echo "User ID: " . $_SESSION['user_id'] . "\n";
    echo "Username: " . $_SESSION['username'] . "\n";
} else {
    echo "LOGIN FAILED\n";
    if (!$user) {
        echo "Reason: User not found\n";
    } else {
        echo "Reason: Password incorrect\n";
    }
}
?>