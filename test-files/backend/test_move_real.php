<?php
// Test the exact logic from upload_document.php
session_start();
$_SESSION['user_id'] = 1;
$_SESSION['username'] = 'admin';

// Simulate the file upload data
$fileName = 'test.pdf';
$uploadDir = __DIR__ . '/../uploads/';
$filePath = $uploadDir . $fileName;

// Create a test file in temp directory (simulating uploaded file)
$tempFile = tempnam(sys_get_temp_dir(), 'upload_test_');
file_put_contents($tempFile, '%PDF-1.4 Test PDF Content');

echo "Testing move_uploaded_file:\n";
echo "Temp file: $tempFile\n";
echo "Target path: $filePath\n";
echo "Upload dir: $uploadDir\n";
echo "Dir exists: " . (is_dir($uploadDir) ? 'yes' : 'no') . "\n";
echo "Dir is writable: " . (is_writable($uploadDir) ? 'yes' : 'no') . "\n";

// Test the move
$result = move_uploaded_file($tempFile, $filePath);
echo "Move result: " . ($result ? 'SUCCESS' : 'FAILED') . "\n";

if (!$result) {
    $error = error_get_last();
    echo "Error: " . ($error ? $error['message'] : 'Unknown error') . "\n";
}

// Check if file exists now
echo "File exists after move: " . (file_exists($filePath) ? 'yes' : 'no') . "\n";

// Cleanup
if (file_exists($filePath)) {
    unlink($filePath);
}
if (file_exists($tempFile)) {
    unlink($tempFile);
}
?>