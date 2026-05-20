<?php
session_start();
$_SESSION['user_id'] = 1;
$_SESSION['username'] = 'admin';

// Test the debug upload script with a simulated file upload
$_SERVER['REQUEST_METHOD'] = 'POST';
$_POST['document_title'] = 'Test Document';
$_POST['case_reference'] = '2026-001';
$_POST['status'] = 'Pending Approval';

// Create a dummy PDF file in the temp directory
$dummyFile = tempnam(sys_get_temp_dir(), 'upload_test_');
$pdfContent = '%PDF-1.4\n%âãÏÓ\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 44 >>\nstream\nBT\n70 720 Td\n(Fake PDF Content) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000010 00000 n \n0000000053 00000 n \n0000000102 00000 n \n0000000179 00000 n \ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n273\n%%EOF';
file_put_contents($dummyFile, $pdfContent);

// Set up the file upload array
$_FILES['document_file'] = [
    'name' => 'test.pdf',
    'type' => 'application/pdf',
    'tmp_name' => $dummyFile,
    'error' => UPLOAD_ERR_OK,
    'size' => strlen($pdfContent)
];

// Start output buffering to capture the JSON response
ob_start();
include 'C:\xampp1\htdocs\kaso-solve\backend\upload_document_debug.php';
$response = ob_get_clean();

// Clean up the dummy file
@unlink($dummyFile);

// Output the response
echo $response;
?>