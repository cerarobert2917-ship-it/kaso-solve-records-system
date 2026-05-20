<?php
// Simple isolated test of file moving
$tempFile = tempnam(sys_get_temp_dir(), 'iso_test_');
file_put_contents($tempFile, 'test content');

$targetDir = 'C:/xampp1/htdocs/kaso-solve/backend/uploads/';
$targetFile = $targetDir . 'iso_test_' . basename($tempFile);

echo "Isolated file move test:\n";
echo "Temp file: $tempFile\n";
echo "Target file: $targetFile\n";
echo "Target dir exists: " . (is_dir($targetDir) ? 'yes' : 'no') . "\n";
echo "Target dir writable: " . (is_writable($targetDir) ? 'yes' : 'no') . "\n";

// Try the move
if (move_uploaded_file($tempFile, $targetFile)) {
    echo "SUCCESS: File moved\n";
} else {
    echo "FAILED: File move failed\n";
    $error = error_get_last();
    echo "Error: " . ($error['message'] ?? 'Unknown error') . "\n";
}

// Check if it worked
if (file_exists($targetFile)) {
    echo "File exists at target\n";
    unlink($targetFile); // cleanup
} else {
    echo "File does NOT exist at target\n";
}

// Cleanup temp file if it still exists
if (file_exists($tempFile)) {
    unlink($tempFile);
}
?>