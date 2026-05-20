<?php
require_once 'config.php';

// Test login function
function testLogin($username, $password) {
    global $pdo;
    $stmt = $pdo->prepare("SELECT id, name, password FROM admins WHERE name = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password'])) {
        return [
            'success' => true,
            'user_id' => $user['id'],
            'username' => $user['name']
        ];
    } else {
        return [
            'success' => false,
            'message' => 'Invalid credentials'
        ];
    }
}

// Test with admin user
$result = testLogin('admin', 'admin123');
if ($result['success']) {
    echo "Login successful!\n";
    echo "User ID: " . $result['user_id'] . "\n";
    echo "Username: " . $result['username'] . "\n";
} else {
    echo "Login failed: " . $result['message'] . "\n";
}

// Test with wrong password
$result = testLogin('admin', 'wrongpassword');
if ($result['success']) {
    echo "Login successful!\n";
} else {
    echo "Login failed (expected): " . $result['message'] . "\n";
}

// Test with non-existent user
$result = testLogin('nonexistent', 'anything');
if ($result['success']) {
    echo "Login successful!\n";
} else {
    echo "Login failed (expected): " . $result['message'] . "\n";
}
?>