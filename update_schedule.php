<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $id = $_POST['id'] ?? null;
    $case_id = $_POST['case_id'] ?? null;
    $hearing_date = $_POST['hearing_date'] ?? '';
    $time = $_POST['time'] ?? '';
    $lupon_id = $_POST['lupon_id'] ?? null;
    $hearing_type = $_POST['hearing_type'] ?? '';
    $status = $_POST['status'] ?? '';
    $hearing_phase = $_POST['hearing_phase'] ?? 'First Hearing';
    $case_number = $_POST['case_number'] ?? '';
    $complainant = $_POST['complainant'] ?? '';
    $complainant_address = $_POST['complainant_address'] ?? '';
    $offender = $_POST['offender'] ?? '';
    $offender_address = $_POST['offender_address'] ?? '';
    $lupon_name = $_POST['lupon_name'] ?? '';

    if (empty($hearing_date) || empty($time) || empty($hearing_type)) {
        echo json_encode(['success' => false, 'error' => 'Missing required fields']);
        exit();
    }

    try {
        // 1. Find or create case
        if (!empty($case_number)) {
            $stmtFindCase = $pdo->prepare("SELECT id FROM cases WHERE case_number = ?");
            $stmtFindCase->execute([$case_number]);
            $existingCase = $stmtFindCase->fetch(PDO::FETCH_ASSOC);
            
            if ($existingCase) {
                $case_id = $existingCase['id'];
                $stmtCaseUpdate = $pdo->prepare("UPDATE cases SET complainant_name=?, complainant_address=?, offender_name=?, offender_address=?, status=? WHERE id=?");
                $stmtCaseUpdate->execute([$complainant, $complainant_address, $offender, $offender_address, $status, $case_id]);
            } else {
                $stmtCaseInsert = $pdo->prepare("INSERT INTO cases (case_number, complainant_name, complainant_address, offender_name, offender_address, status, complaint_type, date_filed) VALUES (?, ?, ?, ?, ?, ?, 'Unspecified', CURDATE())");
                $stmtCaseInsert->execute([$case_number, $complainant, $complainant_address, $offender, $offender_address, $status]);
                $case_id = $pdo->lastInsertId();
            }
        }

        // 2. Find or create lupon member
        $lupon_id = null;
        if (!empty($lupon_name)) {
            $stmtFindLupon = $pdo->prepare("SELECT id FROM lupon_members WHERE full_name = ?");
            $stmtFindLupon->execute([$lupon_name]);
            $existingLupon = $stmtFindLupon->fetch(PDO::FETCH_ASSOC);
            
            if ($existingLupon) {
                $lupon_id = $existingLupon['id'];
            } else {
                $stmtLuponInsert = $pdo->prepare("INSERT INTO lupon_members (full_name, position) VALUES (?, 'Member')");
                $stmtLuponInsert->execute([$lupon_name]);
                $lupon_id = $pdo->lastInsertId();
            }
        }

        // 3. Update or Insert Hearing Schedule
        $stmtFindSched = $pdo->prepare("SELECT id FROM hearing_schedules WHERE id = ?");
        $stmtFindSched->execute([$id]);
        if ($stmtFindSched->fetch()) {
            $stmt = $pdo->prepare("UPDATE hearing_schedules SET case_id=?, lupon_id=?, hearing_date=?, time=?, hearing_type=?, hearing_phase=?, status=? WHERE id=?");
            $stmt->execute([$case_id, $lupon_id, $hearing_date, $time, $hearing_type, $hearing_phase, $status, $id]);
        } else {
            if ($id) {
                $stmt = $pdo->prepare("INSERT INTO hearing_schedules (id, case_id, lupon_id, hearing_date, time, hearing_type, hearing_phase, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
                $stmt->execute([$id, $case_id, $lupon_id, $hearing_date, $time, $hearing_type, $hearing_phase, $status]);
            } else {
                $stmt = $pdo->prepare("INSERT INTO hearing_schedules (case_id, lupon_id, hearing_date, time, hearing_type, hearing_phase, status) VALUES (?, ?, ?, ?, ?, ?, ?)");
                $stmt->execute([$case_id, $lupon_id, $hearing_date, $time, $hearing_type, $hearing_phase, $status]);
            }
        }

        echo json_encode(['success' => true]);
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
    }
}
?>
