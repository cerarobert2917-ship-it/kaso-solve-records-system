<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Start session to mimic the real environment
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Simulate a POST request to login_process.php
$_POST['username'] = 'admin';
$_POST['password'] = 'admin123';
$_SERVER['REQUEST_METHOD'] = 'POST';

// Start output buffering to capture headers and content
ob_start();
// Include the login_process.php file
include 'C:\xampp1\htdocs\kaso-solve\backend\login_process.php';
// Get the headers that have been sent
$headers = headers_list();
// Get the buffer content (should be empty if header() was used and no echo)
$content = ob_get_clean();

echo "=== HEADERS ===\n";
print_r($headers);
echo "\n\n=== CONTENT ===\n";
echo $content;
echo "\n\n=== SESSION ===\n";
print_r($_SESSION);
echo "\n\n=== END ===\n";

// Check for Location header in the headers list
$redirect_to = null;
foreach ($headers as $header) {
    if (stripos($header, 'Location:') === 0) {
        $redirect_to = trim(substr($header, 9));
        break;
    }
}

if ($redirect_to) {
    echo "SUCCESS: Redirect header found: $redirect_to\n";
} else {
    echo "ERROR: No redirect header found.\n";
}
?>