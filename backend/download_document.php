<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
require_once 'config.php';

// Check for valid session
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    die('Unauthorized access');
}

// Get the file path from query string
if (!isset($_GET['file']) || empty($_GET['file'])) {
    http_response_code(400);
    die('File not specified');
}

$fileName = basename($_GET['file']); // Use basename to prevent directory traversal
$uploadDir = __DIR__ . '/../uploads/';
$filePath = $uploadDir . $fileName;

// Verify file exists
if (!file_exists($filePath)) {
    http_response_code(404);
    die('File not found');
}

// Verify the file belongs to the user (optional security check)
// You can add a database check here to ensure the user has access to this file

try {
    // Get file info from database (optional)
    // $stmt = $pdo->prepare("SELECT document_name FROM documents WHERE file_path = ?");
    // $stmt->execute([$fileName]);
    // $fileInfo = $stmt->fetch();
    
    // Set headers for download
    header('Content-Description: File Transfer');
    header('Content-Type: application/octet-stream');
    header('Content-Disposition: attachment; filename="' . basename($filePath) . '"');
    header('Expires: 0');
    header('Cache-Control: must-revalidate');
    header('Pragma: public');
    header('Content-Length: ' . filesize($filePath));
    
    // Clear output buffer
    if (ob_get_level()) {
        ob_end_clean();
    }
    
    // Read the file and output it
    readfile($filePath);
    exit;
} catch (Exception $e) {
    http_response_code(500);
    die('Error downloading file');
}
?>