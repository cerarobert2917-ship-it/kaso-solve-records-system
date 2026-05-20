<?php
session_start();
require_once 'config.php';

// Uncomment auth check in production
// require_once 'auth_check.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $case_number = $_POST['case_number'] ?? '';
    $complainant_name = $_POST['complainant_name'] ?? '';
    $complainant_address = $_POST['complainant_address'] ?? '';
    $offender_name = $_POST['offender_name'] ?? '';
    $offender_address = $_POST['offender_address'] ?? '';
    $complaint_type = $_POST['complaint_type'] ?? '';
    $date_filed = $_POST['date_filed'] ?? '';
    $status = $_POST['status'] ?? 'Pending';

    if (empty($case_number) || empty($complainant_name) || empty($offender_name) || empty($complaint_type) || empty($date_filed)) {
        header("Location: ../frontend/html/case_records.html?error=empty_fields");
        exit();
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO cases (case_number, complainant_name, complainant_address, offender_name, offender_address, complaint_type, date_filed, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        
        if ($stmt->execute([$case_number, $complainant_name, $complainant_address, $offender_name, $offender_address, $complaint_type, $date_filed, $status])) {
            header("Location: ../frontend/html/case_records.html?success=1");
            exit();
        } else {
            header("Location: ../frontend/html/case_records.html?error=insert_failed");
            exit();
        }
    } catch (PDOException $e) {
        // Handle duplicate case number or other DB errors
        header("Location: ../frontend/html/case_records.html?error=db_error");
        exit();
    }
} else {
    header("Location: ../frontend/html/case_records.html");
    exit();
}
?>
