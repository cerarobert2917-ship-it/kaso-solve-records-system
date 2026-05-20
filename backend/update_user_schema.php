<?php
session_start();
require_once 'config.php';

try {
    // Check if profile_picture column exists
    $stmt = $pdo->query("SHOW COLUMNS FROM admins LIKE 'profile_picture'");
    $columnExists = $stmt->fetch();

    if (!$columnExists) {
        // Add profile_picture column
        $sql = "ALTER TABLE admins ADD COLUMN profile_picture VARCHAR(255) DEFAULT NULL";
        $pdo->exec($sql);
        echo "Success: profile_picture column added to admins table";
    } else {
        echo "Info: profile_picture column already exists";
    }

    // Also check if name column exists (settings uses 'name' but admins table might have 'username')
    $stmt = $pdo->query("SHOW COLUMNS FROM admins LIKE 'name'");
    $nameExists = $stmt->fetch();

    if (!$nameExists) {
        // Check if username exists
        $stmt = $pdo->query("SHOW COLUMNS FROM admins LIKE 'username'");
        $usernameExists = $stmt->fetch();

        if ($usernameExists) {
            // Rename username to name for consistency with settings form
            $sql = "ALTER TABLE admins CHANGE COLUMN username name VARCHAR(100) NOT NULL";
            $pdo->exec($sql);
            echo "\nSuccess: username column renamed to name";
        }
    } else {
        echo "\nInfo: name column already exists";
    }
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
