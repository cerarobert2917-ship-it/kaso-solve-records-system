<?php
require_once 'backend/config.php';
$stmt = $pdo->query("SELECT id, document_name, LENGTH(document_name) as len, HEX(document_name) as hex FROM documents");
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    echo "ID: {$row['id']}, Name: {$row['document_name']}, Len: {$row['len']}, Hex: {$row['hex']}" . PHP_EOL;
}
?>