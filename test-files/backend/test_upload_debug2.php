<?php
ob_start(); // Start buffering at the very beginning

// Test upload_document.php
session_start();
$_SESSION['user_id'] = 1;
$_SESSION['username'] = 'admin';

$_SERVER['REQUEST_METHOD'] = 'POST';
$_POST['document_title'] = 'Test Document';
$_POST['case_reference'] = '2026-001';
$_POST['status'] = 'Pending Approval';

// Create a dummy file for testing
$dummyFile = __DIR__ . '/test.pdf';
file_put_contents($dummyFile, '%PDF-1.4\n%âãÏÓ\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 44 >>\nstream\nBT\n70 720 Td\n(Fake PDF Content) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000010 00000 n \n0000000053 00000 n \n0000000102 00000 n \n0000000179 00000 n \ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n273\n%%EOF');

$_FILES['document_file'] = [
    'name' => 'test.pdf',
    'type' => 'application/pdf',
    'tmp_name' => $dummyFile,
    'error' => UPLOAD_ERR_OK,
    'size' => filesize($dummyFile)
];

// Let's also add some debug to the upload_document.php by temporarily modifying it
// We'll do this by creating a wrapper that captures the error from move_uploaded_file

// First, let's check the paths
$uploadDir = __DIR__ . '/uploads/';
echo "Debug: Upload directory set to: $uploadDir\n";
echo "Debug: Directory exists: " . (is_dir($uploadDir) ? 'yes' : 'no') . "\n";
echo "Debug: Directory is writable: " . (is_writable($uploadDir) ? 'yes' : 'no') . "\n";

// Now, let's test the move_uploaded_file function directly with the same parameters
$fileName = uniqid('doc_', true) . '.pdf'; // Simulate the file name generation
$filePath = $uploadDir . $fileName;
echo "Debug: Target file path: $filePath\n";

// Try to move the file
if (move_uploaded_file($dummyFile, $filePath)) {
    echo "Debug: move_uploaded_file succeeded\n";
    // Clean up the test file
    @unlink($filePath);
} else {
    echo "Debug: move_uploaded_file failed\n";
    $error = error_get_last();
    echo "Debug: Error: " . ($error['message'] ?? 'Unknown error') . "\n";
}

// Now run the actual script
include 'C:\xampp1\htdocs\kaso-solve\backend\upload_document.php';
$response = ob_get_clean();
echo "Response: $response\n";

// Cleanup
@unlink($dummyFile);
?>