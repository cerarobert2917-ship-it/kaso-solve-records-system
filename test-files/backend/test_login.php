<?php
$_SERVER['REQUEST_METHOD'] = 'POST';
$_POST['username'] = 'admin';
$_POST['password'] = 'admin123';

ob_start();
include 'C:\xampp1\htdocs\kaso-solve\backend\login_process.php';
$output = ob_get_clean();

echo $output;
?>