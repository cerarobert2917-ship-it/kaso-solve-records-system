<?php
// Complete test of upload logic with session
session_start();
$_SESSION['user_id'] = 1;
$_SESSION['username'] = 'admin';

// Simulate POST data
$_SERVER['REQUEST_METHOD'] = 'POST';
$_POST['document_title'] = 'Test Document';
$_POST['case_reference'] = '2026-001';
$_POST['status'] = 'Pending Approval';

// Create test file
$dummyFile = __DIR__ . '/test_upload.pdf';
$pdfContent = '%PDF-1.4\n%âãÏÓ\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 44 >>\nstream\nBT\n70 720 Td\n(Fake PDF Content) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000010 00000 n \n0000000053 00000 n \n0000000102 00000 n \n0000000179 00000 n \ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n273\n%%EOF';
file_put_contents($dummyFile, $pdfContent);

// Set up file array
$_FILES['document_file'] = [
    'name' => 'test.pdf',
    'type' => 'application/pdf',
    'tmp_name' => $dummyFile,
    'error' => UPLOAD_ERR_OK,
    'size' => strlen($pdfContent)
];

// Now run the actual upload logic
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit();
}

$document_title = $_POST['document_title'] ?? '';
$case_reference = $_POST['case_reference'] ?? '';
$status = $_POST['status'] ?? 'Pending Approval';

// Validate
if (empty($document_title)) {
    echo json_encode(['success' => false, 'error' => 'Document title is required']);
    exit();
}

if (empty($case_reference)) {
    echo json_encode(['success' => false, 'error' => 'Case reference is required']);
    exit();
}

// Look up case by case_number
$stmt = $pdo->prepare("SELECT id FROM cases WHERE case_number = ?");
$stmt->execute([$case_reference]);
$case = $stmt->fetch();

$case_id = $case ? $case['id'] : null;
$case_ref = $case_reference;

$allowedStatuses = ['Pending Approval', 'For Revision', 'Finalized', 'Rejected', 'Voided'];
if (!in_array($status, $allowedStatuses)) {
    echo json_encode(['success' => false, 'error' => 'Invalid status value']);
    exit();
}

// File upload handling
if (!isset($_FILES['document_file']) || $_FILES['document_file']['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(['success' => false, 'error' => 'File upload failed']);
    exit();
}

$file = $_FILES['document_file'];
$allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
$fileType = $file['type'];
if (!in_array($fileType, $allowedTypes)) {
    echo json_encode(['success' => false, 'error' => 'Invalid file type. Only PDF, JPG, and PNG are allowed.']);
    exit();
}

// Generate a unique filename to avoid collisions
$fileExt = '';
switch ($fileType) {
    case 'application/pdf':
        $fileExt = '.pdf';
        break;
    case 'image/jpeg':
        $fileExt = '.jpg';
        break;
    case 'image/png':
        $fileExt = '.png';
        break;
    default:
        echo json_encode(['success' => false, 'error' => 'Invalid file type']);
        exit();
}

$fileName = uniqid('doc_', true) . $fileExt;
$uploadDir = __DIR__ . '/uploads/';

// Ensure upload directory exists
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$filePath = $uploadDir . $fileName;

    // Move uploaded file - using copy+unlink approach to avoid Windows issues
    if (!copy($file['tmp_name'], $filePath)) {
        $errorMsg = 'Failed to save file: ' . (error_get_last()['message'] ?? 'Unknown error');
        error_log("Upload error: $errorMsg. File: {$file['tmp_name']} -> $filePath");
        echo json_encode(['success' => false, 'error' => $errorMsg]);
        exit();
    }
    // Remove the temporary file
    @unlink($file['tmp_name']);

// Save to database
try {
    $stmt = $pdo->prepare("INSERT INTO documents (document_name, file_path, case_id, case_reference, date_uploaded, status) VALUES (?, ?, ?, ?, NOW(), ?)");
    if ($stmt->execute([$document_title, $fileName, $case_id, $case_ref, $status])) {
        echo json_encode(['success' => true, 'message' => 'Document uploaded successfully']);
    } else {
        // Delete the uploaded file if database insert fails
        @unlink($filePath);
        echo json_encode(['success' => false, 'error' => 'Database error']);
    }
} catch (PDOException $e) {
    // Delete the uploaded file if database insert fails
    @unlink($filePath);
    echo json_encode(['success' => false, 'error' => 'Database error']);
}

// Cleanup test file
@unlink($dummyFile);
?>