<?php
// Debug the copy operation
session_start();
$_SESSION['user_id'] = 1;

// Create a test file in temp directory
$tempFile = tempnam(sys_get_temp_dir(), 'upload_test_');
file_put_contents($tempFile, 'test content');

// Set up target path like in upload_document.php
$uploadDir = __DIR__ . '/uploads/';
$targetFile = $uploadDir . 'test_copy.pdf';

// Echo some debug info
echo "PHP Version: " . phpversion() . "<br>";
echo "Temp file: $tempFile<br>";
echo "Target file: $targetFile<br>";
echo "Upload dir exists: " . (is_dir($uploadDir) ? 'yes' : 'no') . "<br>";
echo "Upload dir is writable: " . (is_writable($uploadDir) ? 'yes' : 'no') . "<br>";
echo "Temp file exists: " . (file_exists($tempFile) ? 'yes' : 'no') . "<br>";
echo "Temp file is readable: " . (is_readable($tempFile) ? 'yes' : 'no') . "<br>";
echo "Temp file size: " . filesize($tempFile) . " bytes<br>";

// Try the copy
if (copy($tempFile, $targetFile)) {
    echo "<br>copy result: SUCCESS<br>";
    // Remove the source file (simulating unlink of temp file)
    if (unlink($tempFile)) {
        echo "Source file unlinked successfully.<br>";
    } else {
        echo "Failed to unlink source file.<br>";
    }
} else {
    echo "<br>copy result: FAILED<br>";
    $error = error_get_last();
    echo "Error: " . ($error['message'] ?? 'Unknown error') . "<br>";
    // Also check if we can write to the directory by creating a file directly
    $directFile = $uploadDir . 'direct_test.txt';
    if (file_put_contents($directFile, 'test') !== false) {
        echo "Direct file write: SUCCESS<br>";
        unlink($directFile);
    } else {
        echo "Direct file write: FAILED<br>";
        $error2 = error_get_last();
        echo "Direct write error: " . ($error2['message'] ?? 'Unknown error') . "<br>";
    }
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