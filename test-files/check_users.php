<?php
require_once 'backend/config.php';
$stmt = $pdo->query('SELECT id, username FROM users');
while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    echo $row['id'] . ':' . $row['username'] . PHP_EOL;
}
?>