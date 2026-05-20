<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $username = $_POST['username'] ?? '';
    $password = $_POST['password'] ?? '';

    if (empty($username) || empty($password)) {
        header("Location: ../frontend/html/login.html?error=empty_fields");
        exit();
    }

    $stmt = $pdo->prepare("SELECT id, name, password FROM admins WHERE name = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password'])) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['name'];
        header("Location: ../frontend/html/dashboard.html");
        exit();
    } else {
        header("Location: ../frontend/html/login.html?error=invalid_credentials");
        exit();
    }
} else {
    header("Location: ../frontend/html/login.html");
    exit();
}
?>