<?php
// Simple test to isolate the issue
session_start();
$_SESSION['user_id'] = 1;

// Create a test file in temp directory
$tempFile = tempnam(sys_get_temp_dir(), 'upload_test_');
file_put_contents($tempFile, 'test content');

// Set up target path like in upload_document.php
$uploadDir = __DIR__ . '/uploads/';
$targetFile = $uploadDir . 'test_move.pdf';

// Echo some debug info
echo "PHP Version: " . phpversion() . "<br>";
echo "Temp file: $tempFile<br>";
echo "Target file: $targetFile<br>";
echo "Upload dir exists: " . (is_dir($uploadDir) ? 'yes' : 'no') . "<br>";
echo "Upload dir is writable: " . (is_writable($uploadDir) ? 'yes' : 'no') . "<br>";
echo "Temp file exists: " . (file_exists($tempFile) ? 'yes' : 'no') . "<br>";
echo "Temp file is readable: " . (is_readable($tempFile) ? 'yes' : 'no') . "<br>";

// Try the move
$result = move_uploaded_file($tempFile, $targetFile);
echo "<br>move_uploaded_file result: " . ($result ? 'SUCCESS' : 'FAILED') . "<br>";

if (!$result) {
    $error = error_get_last();
    echo "Error: " . ($error['message'] ?? 'Unknown error') . "<br>";
}

// Check if file exists at target
if (file_exists($targetFile)) {
    echo "SUCCESS: File exists at target<br>";
    // Clean up
    unlink($targetFile);
} else {
    echo "FAILED: File does NOT exist at target<br>";
}

// Clean up temp file if it still exists
if (file_exists($tempFile)) {
    unlink($tempFile);
}
?>