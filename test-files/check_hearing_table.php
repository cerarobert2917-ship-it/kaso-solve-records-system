<?php
require_once 'backend/config.php';
try {
    $stmt = $pdo->query("DESCRIBE hearing_schedules");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($columns, JSON_PRETTY_PRINT);
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
