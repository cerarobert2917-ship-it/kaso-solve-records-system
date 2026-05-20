<?php
require_once '/xampp/htdocs/kaso-solve/backend/config.php';
$stmt = $pdo->prepare('SELECT name, password FROM users WHERE name = ?');
$stmt->execute(['ishi291']);
$user = $stmt->fetch();
if ($user) {
    echo 'User: ' . $user['name'] . PHP_EOL;
    echo 'Hash: ' . $user['password'] . PHP_EOL;
    echo 'Verify "ishi291": ' . (password_verify('ishi291', $user['password']) ? 'YES' : 'NO') . PHP_EOL;
    echo 'Verify "password": ' . (password_verify('password', $user['password']) ? 'YES' : 'NO') . PHP_EOL;
    echo 'Verify "123456": ' . (password_verify('123456', $user['password']) ? 'YES' : 'NO') . PHP_EOL;
}
