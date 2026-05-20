<?php
session_start();
require_once 'config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

try {
    // Basic case counts by status
    $stmt = $pdo->query("SELECT status, COUNT(*) as count FROM cases GROUP BY status");
    $statusCounts = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

    $totalCases = array_sum($statusCounts);
    $pending = $statusCounts['Pending'] ?? 0;
    $settled = $statusCounts['Settled'] ?? 0;
    $unsettled = $statusCounts['Unsettled'] ?? 0;

    // Scheduled hearings count
    $stmt = $pdo->query("SELECT COUNT(*) FROM hearing_schedules WHERE status = 'Scheduled'");
    $upcomingHearings = (int) $stmt->fetchColumn();

    // Monthly case counts for current year (for bar chart)
    $stmt = $pdo->query("
        SELECT MONTH(date_filed) as month, COUNT(*) as count
        FROM cases
        WHERE YEAR(date_filed) = YEAR(CURDATE())
        GROUP BY MONTH(date_filed)
    ");
    $monthlyData = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

    $monthlyCounts = [];
    for ($i = 1; $i <= 12; $i++) {
        $monthlyCounts[] = $monthlyData[$i] ?? 0;
    }

    echo json_encode([
        'success' => true,
        'totalCases' => $totalCases,
        'pending' => $pending,
        'settled' => $settled,
        'unsettled' => $unsettled,
        'upcomingHearings' => $upcomingHearings,
        'monthlyCounts' => $monthlyCounts,
        'username' => $_SESSION['username']
    ]);
} catch (PDOException $e) {
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
