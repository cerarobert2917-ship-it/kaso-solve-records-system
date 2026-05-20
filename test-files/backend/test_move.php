<?php
// Simple test of move_uploaded_file
session_start();
$_SESSION['user_id'] = 1;
$_SESSION['username'] = 'admin';

// Create test file in temp directory
$tempFile = tempnam(sys_get_temp_dir(), 'upload_test_');
file_put_contents($tempFile, 'Test file content');

// Set up file array like PHP would
$fileName = 'test.txt';
$uploadDir = __DIR__ . '/../uploads/';
$targetPath = $uploadDir . $fileName;

echo "Temp file: $tempFile\n";
echo "Target path: $targetPath\n";
echo "Upload dir exists: " . (is_dir($uploadDir) ? 'yes' : 'no') . "\n";
echo "Upload dir writable: " . (is_writable($uploadDir) ? 'yes' : 'no') . "\n";

// Try to move the file
if (move_uploaded_file($tempFile, $targetPath)) {
    echo "SUCCESS: File moved\n";
} else {
    echo "FAILED: File move failed\n";
    $error = error_get_last();
    if ($error) {
        echo "Error: " . $error['message'] . "\n";
    } else {
        echo "Error: Unknown\n";
    }
}

// Cleanup
if (file_exists($targetPath)) {
    unlink($targetPath);
}
if (file_exists($tempFile)) {
    unlink($tempFile);
}
?>