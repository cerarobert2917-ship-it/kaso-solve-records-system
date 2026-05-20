<?php
error_reporting(0);
ini_set('display_errors', 0);

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    // Determine which form was submitted
    $updateType = isset($_POST['update_type']) ? $_POST['update_type'] : '';

    if ($updateType === 'profile') {
        // Handle profile settings update
        $name = $_POST['name'] ?? '';
        $email = $_POST['email'] ?? '';
        $current_password = $_POST['current_password'] ?? '';
        $new_password = $_POST['new_password'] ?? '';
        $confirm_password = $_POST['confirm_password'] ?? '';

        // Validate required fields
        if (empty($name) || empty($email)) {
            echo json_encode(['success' => false, 'error' => 'Name and email are required']);
            exit();
        }

        // Get current user data
        $stmt = $pdo->prepare("SELECT password, profile_picture FROM admins WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        $user = $stmt->fetch();

        if (!$user) {
            echo json_encode(['success' => false, 'error' => 'User not found']);
            exit();
        }

        // Handle profile picture upload if a file was provided
        $profilePicturePath = $user['profile_picture'];
        if (isset($_FILES['profile_picture']) && $_FILES['profile_picture']['error'] === UPLOAD_ERR_OK) {
            $file = $_FILES['profile_picture'];
            
            // Validate file type
            $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            $finfo = finfo_open(FILEINFO_MIME_TYPE);
            $mimeType = finfo_file($finfo, $file['tmp_name']);
            finfo_close($finfo);
            
            if (!in_array($mimeType, $allowedTypes)) {
                echo json_encode(['success' => false, 'error' => 'Invalid file type. Only JPG, PNG, GIF, and WebP are allowed.']);
                exit();
            }
            
            // Validate file size (max 2MB)
            $maxSize = 2 * 1024 * 1024; // 2MB
            if ($file['size'] > $maxSize) {
                echo json_encode(['success' => false, 'error' => 'File size too large. Maximum 2MB allowed.']);
                exit();
            }
            
            // Generate unique filename
            $fileExtension = pathinfo($file['name'], PATHINFO_EXTENSION);
            $fileName = 'profile_' . $_SESSION['user_id'] . '_' . time() . '.' . $fileExtension;
            $uploadDir = __DIR__ . '/uploads/profile_pictures/';
            $uploadPath = $uploadDir . $fileName;
            
            // Create directory if it doesn't exist
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }
            
            // Move uploaded file
            if (move_uploaded_file($file['tmp_name'], $uploadPath)) {
                // Delete old profile picture if exists
                if ($user['profile_picture'] && file_exists(__DIR__ . '/' . $user['profile_picture'])) {
                    unlink(__DIR__ . '/' . $user['profile_picture']);
                }
                // Store relative path
                $profilePicturePath = 'backend/uploads/profile_pictures/' . $fileName;
            } else {
                echo json_encode(['success' => false, 'error' => 'Failed to upload profile picture']);
                exit();
            }
        }

        // Verify current password if provided (if changing password)
        if (!empty($new_password)) {
            if (empty($current_password)) {
                echo json_encode(['success' => false, 'error' => 'Current password is required to set a new password']);
                exit();
            }
            if (!password_verify($current_password, $user['password'])) {
                echo json_encode(['success' => false, 'error' => 'Current password is incorrect']);
                exit();
            }
            if ($new_password !== $confirm_password) {
                echo json_encode(['success' => false, 'error' => 'New password and confirmation do not match']);
                exit();
            }
            if (strlen($new_password) < 6) {
                echo json_encode(['success' => false, 'error' => 'New password must be at least 6 characters long']);
                exit();
            }
            // Hash the new password
            $hashed_password = password_hash($new_password, PASSWORD_DEFAULT);
            // Update user with name, email, profile picture, and password
            $stmt = $pdo->prepare("UPDATE admins SET name = ?, email = ?, password = ?, profile_picture = ? WHERE id = ?");
            if ($stmt->execute([$name, $email, $hashed_password, $profilePicturePath, $_SESSION['user_id']])) {
                // Update session name
                $_SESSION['username'] = $name;
                echo json_encode(['success' => true, 'message' => 'Profile updated successfully', 'profile_picture' => $profilePicturePath]);
            } else {
                echo json_encode(['success' => false, 'error' => 'Failed to update profile']);
            }
        } else {
            // Only update name, email, and profile picture if password is not being changed
            $stmt = $pdo->prepare("UPDATE admins SET name = ?, email = ?, profile_picture = ? WHERE id = ?");
            if ($stmt->execute([$name, $email, $profilePicturePath, $_SESSION['user_id']])) {
                // Update session name
                $_SESSION['username'] = $name;
                echo json_encode(['success' => true, 'message' => 'Profile updated successfully', 'profile_picture' => $profilePicturePath]);
            } else {
                echo json_encode(['success' => false, 'error' => 'Failed to update profile']);
            }
        }
    } elseif ($updateType === 'system') {
        // Handle system settings update
        $barangay_name = $_POST['barangay_name'] ?? '';
        $contact_number = $_POST['contact_number'] ?? '';

        // Validate required fields
        if (empty($barangay_name) || empty($contact_number)) {
            echo json_encode(['success' => false, 'error' => 'Barangay name and contact number are required']);
            exit();
        }

        // We'll store system settings in a separate table or as options.
        // Since we don't have a system_settings table, we'll create one if not exists or use a placeholder.
        // For simplicity, we'll assume we have a table called `system_settings` with key-value pairs.
        // But note: the instructions do not specify a table for system settings.
        // We have two options: 
        //   1. Create a new table for system settings (if we are allowed to modify the database).
        //   2. Store in the admins table (if it's per admin) or in a separate table for the application.
        //
        // However, the prompt says: "System Settings: Inputs for Barangay Name and Contact Number."
        // Since this is likely application-wide, we should have a table for settings.
        // Let's create a table if it doesn't exist (but note: we are not supposed to run DDL in a handler?).
        // Alternatively, we can assume the table exists. Since we are in a controlled environment, we can create it if needed.
        // But the prompt does not ask to create the table, so we must assume it exists or use an alternative.

        // Since we are not given a table for system settings, and to avoid overcomplicating, we'll store in a new table.
        // We'll do a quick check and create if not exists (but note: this is not ideal for production, but for the task).
        // Alternatively, we can use the existing tables? The barangay name and contact number are not in the admins table.

        // Let's create a table `system_settings` if it doesn't exist (using a separate query, but note: we are in a PHP handler).
        // We'll do it once, but to avoid overhead, we can check and create if not exists.

        // However, the instructions do not specify creating a table for system settings, so we must assume it's already there.
        // We'll proceed by assuming there is a table named `system_settings` with columns: `id`, `setting_key`, `setting_value`.
        // We'll update two rows: barangay_name and contact_number.

        // If the table does not exist, we will catch the error and return a message.

        try {
            // Update barangay name
            $stmt1 = $pdo->prepare("INSERT INTO system_settings (setting_key, setting_value) VALUES ('barangay_name', ?) 
                                    ON DUPLICATE KEY UPDATE setting_value = ?");
            $stmt1->execute([$barangay_name, $barangay_name]);

            // Update contact number
            $stmt2 = $pdo->prepare("INSERT INTO system_settings (setting_key, setting_value) VALUES ('contact_number', ?) 
                                    ON DUPLICATE KEY UPDATE setting_value = ?");
            $stmt2->execute([$contact_number, $contact_number]);

            echo json_encode(['success' => true, 'message' => 'System settings updated successfully']);
        } catch (PDOException $e) {
            // If the table doesn't exist, we try to create it and then retry.
            if ($e->getCode() == '42S02') { // Table doesn't exist
                try {
                    // Create the system_settings table
                    $createTable = $pdo->prepare("CREATE TABLE IF NOT EXISTS system_settings (
                                                    id INT AUTO_INCREMENT PRIMARY KEY,
                                                    setting_key VARCHAR(100) NOT NULL UNIQUE,
                                                    setting_value TEXT,
                                                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                                                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");
                    $createTable->execute();

                    // Now retry the inserts
                    $stmt1 = $pdo->prepare("INSERT INTO system_settings (setting_key, setting_value) VALUES ('barangay_name', ?) 
                                            ON DUPLICATE KEY UPDATE setting_value = ?");
                    $stmt1->execute([$barangay_name, $barangay_name]);

                    $stmt2 = $pdo->prepare("INSERT INTO system_settings (setting_key, setting_value) VALUES ('contact_number', ?) 
                                            ON DUPLICATE KEY UPDATE setting_value = ?");
                    $stmt2->execute([$contact_number, $contact_number]);

                    echo json_encode(['success' => true, 'message' => 'System settings updated successfully']);
                } catch (PDOException $e2) {
                    echo json_encode(['success' => false, 'error' => 'Failed to update system settings: ' . $e2->getMessage()]);
                }
            } else {
                echo json_encode(['success' => false, 'error' => 'Failed to update system settings: ' . $e->getMessage()]);
            }
        }
    } else {
        echo json_encode(['success' => false, 'error' => 'Invalid update type']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Invalid request method']);
}
?>