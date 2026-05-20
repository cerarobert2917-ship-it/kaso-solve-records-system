<?php
$dir = 'C:/xampp1/htdocs/kaso-solve/backend/uploads';
echo 'Testing directory: ' . $dir . PHP_EOL;
echo 'Exists: ' . (is_dir($dir) ? 'yes' : 'no') . PHP_EOL;
echo 'Writable: ' . (is_writable($dir) ? 'yes' : 'no') . PHP_EOL;
$testFile = $dir . '/test_write_' . time() . '.txt';
if (file_put_contents($testFile, 'test') !== false) {
    echo 'Write test: SUCCESS' . PHP_EOL;
    unlink($testFile);
} else {
    echo 'Write test: FAILED' . PHP_EOL;
}
?>