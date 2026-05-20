<?php
// test_write.php - Test if we can write to the uploads directory
session_start();
$_SESSION['user_id'] = 1; // fake session for testing

$uploadDir = __DIR__ . '/uploads/';
$testFile = $uploadDir . 'test_write_' . time() . '.txt';

echo "Testing write to: $testFile<br>";
echo "Upload directory exists: " . (is_dir($uploadDir) ? 'yes' : 'no') . "<br>";
echo "Upload directory is writable: " . (is_writable($uploadDir) ? 'yes' : 'no') . "<br>";

if (file_put_contents($testFile, 'This is a test file.') !== false) {
    echo "SUCCESS: File written.<br>";
    echo "File size: " . filesize($testFile) . " bytes<br>";
    // Clean up
    unlink($testFile);
    echo "Test file removed.<br>";
} else {
    echo "FAILED: Could not write file.<br>";
    if ($error = error_get_last()) {
        echo "Error: " . $error['message'] . "<br>";
    }
}
?>