<?php
// Test move_uploaded_file with a real uploaded file simulation
// Create a file in temp directory and move it manually to simulate upload

$targetDir = 'C:/xampp1/htdocs/kaso-solve/uploads';
$targetFile = $targetDir . '/test_manual.txt';

echo "Testing manual file copy:\n";
echo "Target dir: $targetDir\n";
echo "Target file: $targetFile\n";
echo "Dir exists: " . (is_dir($targetDir) ? 'yes' : 'no') . "\n";
echo "Dir is writable: " . (is_writable($targetDir) ? 'yes' : 'no') . "\n";

// Create test content
$testContent = "This is a test file.\n";

// Try to write directly to target
if (file_put_contents($targetFile, $testContent) !== false) {
    echo "SUCCESS: Direct file write worked\n";
    echo "File size: " . filesize($targetFile) . " bytes\n";
} else {
    echo "FAILED: Direct file write failed\n";
}

// Cleanup
if (file_exists($targetFile)) {
    unlink($targetFile);
}
?>