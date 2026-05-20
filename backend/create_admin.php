<?php
require_once 'config.php';

try {
    // Check if admin already exists
    $stmt = $pdo->prepare("SELECT id FROM admins WHERE name = ?");
    $stmt->execute(['admin']);
    if ($stmt->fetch()) {
        echo "Admin user already exists.\n";
        exit();
    }

    $hash = password_hash('admin123', PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("INSERT INTO admins (name, email, password) VALUES (?, ?, ?)");
    $stmt->execute(['admin', 'admin@example.com', $hash]);
    echo "Admin user created successfully.\n";
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>