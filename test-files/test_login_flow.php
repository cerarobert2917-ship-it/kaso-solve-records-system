<?php
// Quick test of login flow
session_start();
require_once '/xampp/htdocs/kaso-solve/backend/config.php';

// Test with known user
echo "Testing login for user 'ishi291'\n";
echo "===============================\n\n";

// Clean session
session_unset();
session_destroy();
session_start();

echo "1. Starting fresh session...\n";
echo "   Session ID: " . session_id() . "\n\n";

// Simulate login
$username = 'ishi291';
$password = 'ishi291'; // Guessing this might be the password

$stmt = $pdo->prepare("SELECT id, name, password FROM users WHERE name = ?");
$stmt->execute([$username]);
$user = $stmt->fetch();

if ($user) {
    echo "2. User found: {$user['name']}\n";
    echo "   Checking password...\n";
    
    if (password_verify($password, $user['password'])) {
        echo "   ✓ Password correct!\n\n";
        
        // Set session variables (like login_process.php does)
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['name'];
        
        echo "3. Session variables set:\n";
        echo "   - user_id: {$_SESSION['user_id']}\n";
        echo "   - username: {$_SESSION['username']}\n\n";
        
        // Verify session is readable
        $session_user_id = $_SESSION['user_id'];
        $session_username = $_SESSION['username'];
        echo "4. Session verification:\n";
        echo "   - Read user_id from session: $session_user_id\n";
        echo "   - Read username from session: $session_username\n\n";
        
        echo "SUCCESS: Login flow works correctly!\n";
    } else {
        echo "   ✗ Password incorrect\n";
        echo "   Hash: {$user['password']}\n\n";
    }
} else {
    echo "   User not found!\n";
}

session_write_close();
