<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

// if (!isset($_SESSION['user_id'])) {
//     echo json_encode(['error' => 'Unauthorized']);
//     exit();
// }

$search = $_GET['search'] ?? '';
$filter = $_GET['filter'] ?? 'All';

$query = "SELECT * FROM cases WHERE 1=1";
$params = [];

if ($filter !== 'All') {
    $query .= " AND status = ?";
    $params[] = $filter;
}

if (!empty($search)) {
    $query .= " AND (case_number LIKE ? OR complainant_name LIKE ? OR offender_name LIKE ?)";
    $searchTerm = "%$search%";
    $params[] = $searchTerm;
    $params[] = $searchTerm;
    $params[] = $searchTerm;
}

$query .= " ORDER BY created_at DESC";

try {
    $stmt = $pdo->prepare($query);
    $stmt->execute($params);
    $cases = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['cases' => $cases, 'username' => $_SESSION['username']]);
} catch (PDOException $e) {
    echo json_encode(['error' => 'Database error']);
}
?>
