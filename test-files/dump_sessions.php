<?php
$files = glob('C:/xampp/tmp/sess_*');
foreach ($files as $file) {
    $id = basename($file);
    session_id($id);
    session_start();
    echo "Session ID: $id\n";
    print_r($_SESSION);
    session_write_close();
    echo "\n";
}
?>