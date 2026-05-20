<?php
// Test upload_document.php flow by simulating POST
session_start();
$_SESSION['user_id'] = 1;
$_SESSION['username'] = 'testuser';

require 'config.php';

// First, let's see what happens
$json = json_encode(['success' => true, 'message' => 'Document uploaded successfully']);
echo "Expected success response: $json\n";
