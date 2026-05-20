<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'error' => 'Invalid request method']);
    exit();
}

$data = json_decode(file_get_contents('php://input'), true);
$document_id = $data['id'] ?? null;

if (!$document_id) {
    echo json_encode(['success' => false, 'error' => 'Document ID is required']);
    exit();
}

try {
    // First get the file path
    $stmt = $pdo->prepare("SELECT file_path FROM documents WHERE id = ?");
    $stmt->execute([$document_id]);
    $document = $stmt->fetch();
    
    if (!$document) {
        echo json_encode(['success' => false, 'error' => 'Document not found']);
        exit();
    }
    
    // Delete the physical file
    $filePath = __DIR__ . '/../uploads/' . $document['file_path'];
    if (file_exists($filePath)) {
        @unlink($filePath);
    }
    
    // Delete from database
    $stmt = $pdo->prepare("DELETE FROM documents WHERE id = ?");
    if ($stmt->execute([$document_id])) {
        echo json_encode(['success' => true, 'message' => 'Document deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'error' => 'Database error']);
    }
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
?>