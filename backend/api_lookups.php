<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

try {
    $cases = $pdo->query("SELECT id, case_number FROM cases ORDER BY id DESC")->fetchAll(PDO::FETCH_ASSOC);
    $lupon_members = $pdo->query("SELECT id, full_name FROM lupon_members ORDER BY full_name ASC")->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'cases' => $cases,
        'lupon_members' => $lupon_members
    ]);
} catch (PDOException $e) {
    echo json_encode(['error' => 'Database error']);
}
?>
