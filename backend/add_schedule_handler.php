<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $case_id = $_POST['case_id'] ?? '';
    $hearing_date = $_POST['hearing_date'] ?? '';
    $time = $_POST['time'] ?? '';
    $lupon_id = $_POST['lupon_id'] ?? '';
    $hearing_type = $_POST['hearing_type'] ?? '';
    $view_return = $_POST['view_return'] ?? 'table';

    if (empty($case_id) || empty($hearing_date) || empty($time) || empty($lupon_id) || empty($hearing_type)) {
        header("Location: ../frontend/html/hearing_schedule.html?view=$view_return&error=empty_fields");
        exit();
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO hearing_schedules (case_id, lupon_id, hearing_date, time, hearing_type) VALUES (?, ?, ?, ?, ?)");
        
        if ($stmt->execute([$case_id, $lupon_id, $hearing_date, $time, $hearing_type])) {
            header("Location: ../frontend/html/hearing_schedule.html?view=$view_return&success=1");
            exit();
        } else {
            header("Location: ../frontend/html/hearing_schedule.html?view=$view_return&error=insert_failed");
            exit();
        }
    } catch (PDOException $e) {
        header("Location: ../frontend/html/hearing_schedule.html?view=$view_return&error=db_error");
        exit();
    }
} else {
    header("Location: ../frontend/html/hearing_schedule.html");
    exit();
}
?>
