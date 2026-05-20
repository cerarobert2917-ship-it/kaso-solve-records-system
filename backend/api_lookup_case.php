<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

try {
    $case_number = $_GET['case_number'] ?? '';

    if (empty($case_number)) {
        echo json_encode(['success' => false, 'error' => 'Case number is required']);
        exit();
    }

    $stmt = $pdo->prepare("SELECT id, case_number, complainant_name, complainant_address, offender_name, offender_address, complaint_type, status, date_filed FROM cases WHERE case_number = ?");
    $stmt->execute([$case_number]);
    $case = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($case) {
        echo json_encode(['success' => true, 'case' => $case]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Case not found']);
    }
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => 'Database error']);
}
?>
