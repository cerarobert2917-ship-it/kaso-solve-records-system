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
    $id = $_POST['id'] ?? null;

    if (!$id) {
        echo json_encode(['success' => false, 'error' => 'Document ID is required']);
        exit();
    }

    try {
        // First, get the file path to delete the actual file
        $stmt = $pdo->prepare("SELECT file_path FROM documents WHERE id = ?");
        $stmt->execute([$id]);
        $document = $stmt->fetch();

        if ($document) {
            // Delete the file from uploads directory
            $filePath = __DIR__ . '/../uploads/' . $document['file_path'];
            if (file_exists($filePath)) {
                @unlink($filePath); // Suppress warnings if file doesn't exist
            }

            // Delete the database record
            $deleteStmt = $pdo->prepare("DELETE FROM documents WHERE id = ?");
            if ($deleteStmt->execute([$id])) {
                echo json_encode(['success' => true]);
            } else {
                echo json_encode(['success' => false, 'error' => 'Failed to delete document record']);
            }
        } else {
            echo json_encode(['success' => false, 'error' => 'Document not found']);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'error' => 'Database error']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Invalid request method']);
}
?>