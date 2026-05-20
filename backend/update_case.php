<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

// if (!isset($_SESSION['user_id'])) {
//     echo json_encode(['success' => false, 'error' => 'Unauthorized']);
//     exit();
// }

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $id = $_POST['id'] ?? null;
    $complainant_name = $_POST['complainant_name'] ?? '';
    $complainant_address = $_POST['complainant_address'] ?? '';
    $offender_name = $_POST['offender_name'] ?? '';
    $offender_address = $_POST['offender_address'] ?? '';
    $complaint_type = $_POST['complaint_type'] ?? '';
    $date_filed = $_POST['date_filed'] ?? '';
    $status = $_POST['status'] ?? 'Pending';

    if (!$id || empty($complainant_name) || empty($offender_name) || empty($complaint_type) || empty($date_filed)) {
        echo json_encode(['success' => false, 'error' => 'Missing required fields']);
        exit();
    }

    try {
        $stmt = $pdo->prepare("UPDATE cases SET complainant_name=?, complainant_address=?, offender_name=?, offender_address=?, complaint_type=?, date_filed=?, status=? WHERE id=?");
        
        if ($stmt->execute([$complainant_name, $complainant_address, $offender_name, $offender_address, $complaint_type, $date_filed, $status, $id])) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Update failed']);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'error' => 'Database error']);
    }
}
?>
