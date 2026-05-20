<?php
require_once 'backend/config.php';
global $pdo;
$stmt = $pdo->query('SELECT id, case_number FROM cases LIMIT 1');
$row = $stmt->fetch(PDO::FETCH_ASSOC);
echo 'Case ID: ' . $row['id'] . ' (' . $row['case_number'] . ')\n';
?>