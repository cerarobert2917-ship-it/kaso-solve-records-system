<?php
session_start();
require_once "config.php";
header("Content-Type: application/json");

if (!isset($_SESSION["user_id"])) {
    echo json_encode(["error" => "Unauthorized"]);
    exit();
}

// Get total cases filed today
try {
    $stmtToday = $pdo->prepare("SELECT COUNT(*) as count FROM cases WHERE DATE(date_filed) = CURDATE()");
    $stmtToday->execute();
    $totalToday = (int)$stmtToday->fetchColumn();
} catch (PDOException $e) {
    $totalToday = 0;
}

// Get resolved cases this month (status = Settled and date_filed in current month)
$startOfMonth = date('Y-m-01');
$endOfMonth = date('Y-m-t');
$stmtResolved = $pdo->prepare("SELECT COUNT(*) as count FROM cases WHERE status = 'Settled' AND DATE(date_filed) BETWEEN ? AND ?");
$stmtResolved->execute([$startOfMonth, $endOfMonth]);
$resolvedMonthly = $stmtResolved->fetchColumn();

// Get unsettled/pending cases this month (status = Pending AND Unsettled)
$stmtPending = $pdo->prepare("SELECT COUNT(*) as count FROM cases WHERE status IN ('Pending', 'Unsettled') AND DATE(date_filed) BETWEEN ? AND ?");
$stmtPending->execute([$startOfMonth, $endOfMonth]);
$pendingMonthly = $stmtPending->fetchColumn();

// Get monthly total cases (all cases filed this month)
$stmtMonthly = $pdo->prepare("SELECT COUNT(*) as count FROM cases WHERE DATE(date_filed) BETWEEN ? AND ?");
$stmtMonthly->execute([$startOfMonth, $endOfMonth]);
$monthlyCases = $stmtMonthly->fetchColumn();

// Get scheduled hearings count
$stmtHearing = $pdo->prepare("SELECT COUNT(*) as count FROM hearing_schedules WHERE status = 'Scheduled' AND DATE(hearing_date) BETWEEN ? AND ?");
$stmtHearing->execute([$startOfMonth, $endOfMonth]);
$hearingScheduled = $stmtHearing->fetchColumn();

echo json_encode([
    'total_today' => $totalToday,
    'monthly_cases' => (int)$monthlyCases,
    'resolved_monthly' => (int)$resolvedMonthly,
    'pending_monthly' => (int)$pendingMonthly,
    'hearing_scheduled' => (int)$hearingScheduled,
    'username' => $_SESSION['username']
]);
