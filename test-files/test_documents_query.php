<?php
require_once 'backend/config.php';
global $pdo;
$stmt = $pdo->query('SELECT * FROM documents ORDER BY date_uploaded DESC');
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    echo $row['id'] . ": " . $row['document_name'] . " | " . $row['file_path'] . " | case: " . ($row['case_id'] ?? 'NULL') . " | " . $row['date_uploaded'] . "\n";
}
?>