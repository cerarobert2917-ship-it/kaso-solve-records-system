<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

// if (!isset($_SESSION['user_id'])) {
//     echo json_encode(['error' => 'Unauthorized']);
//     exit();
// }

try {
    $query = "SELECT hs.*, c.case_number, c.complainant_name, c.complainant_address, c.offender_name, c.offender_address, c.status as case_status, lm.full_name as lupon_name 
              FROM hearing_schedules hs 
              JOIN cases c ON hs.case_id = c.id 
              LEFT JOIN lupon_members lm ON hs.lupon_id = lm.id 
              ORDER BY hs.hearing_date ASC, hs.time ASC";
    $stmt = $pdo->query($query);
    $all_schedules = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'schedules' => $all_schedules,
        'username' => $_SESSION['username']
    ]);
} catch (PDOException $e) {
    echo json_encode(['error' => 'Database error']);
}
?>
