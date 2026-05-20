<?php
// Test renaming a file from temp to uploads directory (simulating what move_uploaded_file does)
$tempFile = tempnam(sys_get_temp_dir(), 'upload_test_');
file_put_contents($tempFile, 'test content');

$uploadDir = 'C:/xampp1/htdocs/kaso-solve/backend/uploads/';
$targetFile = $uploadDir . 'renamed_test_' . basename($tempFile);

echo "Testing rename from temp to uploads:\n";
echo "Temp file: $tempFile\n";
echo "Target file: $targetFile\n";
echo "Upload dir exists: " . (is_dir($uploadDir) ? 'yes' : 'no') . "\n";
echo "Upload dir writable: " . (is_writable($uploadDir) ? 'yes' : 'no') . "\n";

// Try to rename the file
if (rename($tempFile, $targetFile)) {
    echo "SUCCESS: File renamed\n";
} else {
    echo "FAILED: File rename failed\n";
    $error = error_get_last();
    echo "Error: " . ($error['message'] ?? 'Unknown error') . "\n";
}

// Check if the file exists at the target
if (file_exists($targetFile)) {
    echo "File exists at target\n";
    // Cleanup
    unlink($targetFile);
} else {
    echo "File does NOT exist at target\n";
}

// Cleanup the temp file if it still exists (if rename failed, the temp file still exists)
if (file_exists($tempFile)) {
    unlink($tempFile);
}
?>