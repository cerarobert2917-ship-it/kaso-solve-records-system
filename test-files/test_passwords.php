<?php
require_once '/xampp/htdocs/kaso-solve/backend/config.php';

$stmt = $pdo->prepare("SELECT name, password FROM users WHERE name = ?");
$stmt->execute(['ishi291']);
$user = $stmt->fetch();

echo "Testing common passwords for user 'ishi291':\n";
echo "===========================================\n\n";

$passwords_to_test = [
    'password',
    'Password',
    'password123',
    'Password123',
    '123456',
    '12345678',
    'qwerty',
    'abc123',
    'admin',
    'Admin',
    'test',
    'Test',
    'ishi291',
    'Ishi291',
    '123456789',
    'letmein',
    'welcome',
    'Welcome',
    'monkey',
    'login',
    'master',
    'hello',
    'charlie',
    'aa123456',
    'donald',
    'admin123',
    '1q2w3e4r',
    'sunshine',
    'princess',
    'qwerty123',
    'passw0rd',
    'abc123456',
    '111111',
    '000000',
    'loveme',
    'football',
    'secret',
    'mustang',
    'shadow',
    'pass',
    'kilo',
];

$found = false;
foreach ($passwords_to_test as $pwd) {
    if (password_verify($pwd, $user['password'])) {
        echo "FOUND: Password is '{$pwd}'\n";
        $found = true;
        break;
    }
}

if (!$found) {
    echo "Password not found in common list.\n";
    echo "Hash: {$user['password']}\n";
}
