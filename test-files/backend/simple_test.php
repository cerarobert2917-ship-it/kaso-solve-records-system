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

// Include the login_process.php file directly
include 'C:\xampp1\htdocs\kaso-solve\backend\login_process.php';

// Check session
echo "Session after login attempt:\n";
print_r($_SESSION);

// Check headers
echo "\nHeaders sent:\n";
print_r(headers_list());
?>