<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $name = $_POST['username'] ?? '';  // field name is still "username" in form
    $email = $_POST['email'] ?? '';
    $password = $_POST['password'] ?? '';
    $confirm_password = $_POST['confirm_password'] ?? '';

    if (empty($name) || empty($email) || empty($password) || empty($confirm_password)) {
        header("Location: ../frontend/html/signup.html?error=empty_fields");
        exit();
    }

    if ($password !== $confirm_password) {
        header("Location: ../frontend/html/signup.html?error=password_mismatch");
        exit();
    }

    // Check if user exists
    $stmt = $pdo->prepare("SELECT id FROM admins WHERE name = ? OR email = ?");
    $stmt->execute([$name, $email]);
    if ($stmt->fetch()) {
        header("Location: ../frontend/html/signup.html?error=user_exists");
        exit();
    }

    $hashed_password = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $pdo->prepare("INSERT INTO admins (name, email, password) VALUES (?, ?, ?)");
    if ($stmt->execute([$name, $email, $hashed_password])) {
        $new_id = $pdo->lastInsertId();
        $_SESSION['user_id'] = $new_id;
        $_SESSION['username'] = $name;
        header("Location: ../frontend/html/dashboard.html");
        exit();
    } else {
        header("Location: ../frontend/html/signup.html?error=registration_failed");
        exit();
    }
} else {
    header("Location: ../frontend/html/signup.html");
    exit();
}
?>