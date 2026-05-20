<?php
// Test the documents API endpoint
$_SERVER['REQUEST_METHOD'] = 'GET';
$_SESSION['user_id'] = 1;
$_SESSION['username'] = 'admin';

// Start output buffering
ob_start();

// Include the API endpoint
include 'C:\xampp1\htdocs\kaso-solve\backend\api_documents.php';

// Get the output
$response = ob_get_clean();

// Display the response
echo $response;
?>