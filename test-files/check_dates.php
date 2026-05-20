<?php
require_once 'backend/config.php';
$stmt = $pdo->query("SELECT id, document_name, date_uploaded FROM documents ORDER BY id");
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $dateStr = $row['date_uploaded'];
    $timestamp = strtotime($row['date_uploaded']);
    $valid = $timestamp !== false;
    echo "ID: {$row['id']}, Name: {$row['document_name']}, Date: $dateStr, Valid: " . ($valid ? 'yes' : 'no') . PHP_EOL;
}
?>