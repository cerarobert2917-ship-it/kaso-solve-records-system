<?php
session_start();
require_once "config.php";
header("Content-Type: application/json");

if (!isset($_SESSION["user_id"])) {
    echo json_encode(["error" => "Unauthorized"]);
    exit();
}

try {
    $start_date = $_GET["start_date"] ?? null;
    $end_date = $_GET["end_date"] ?? null;
    $type = $_GET["type"] ?? null;

    $reports = [];

    // Handle different report types
    if ($type === 'hearing_schedule') {
        // Hearing Schedule Report - get hearings from hearing_schedules table, filter by hearing_date
        $q = "SELECT c.case_number, c.complainant_name, c.complainant_address, ";
        $q .= "c.offender_name, c.offender_address, c.complaint_type, ";
        $q .= "h.hearing_date, h.time as hearing_time, h.status, c.date_filed ";
        $q .= "FROM hearing_schedules h ";
        $q .= "JOIN cases c ON h.case_id = c.id ";
        $q .= "WHERE 1=1";
        $params = [];

        if ($start_date) {
            $q .= " AND DATE(h.hearing_date) >= ?";
            $params[] = $start_date;
        }
        if ($end_date) {
            $q .= " AND DATE(h.hearing_date) <= ?";
            $params[] = $end_date;
        }

        $q .= " ORDER BY h.hearing_date DESC, h.time DESC";

        $stmt = $pdo->prepare($q);
        $stmt->execute($params);
        $reports = $stmt->fetchAll(PDO::FETCH_ASSOC);

    } elseif ($type === 'settled') {
        // Settled Cases Report - filter cases with status 'Settled' by date_filed
        $q = "SELECT c.case_number, c.complainant_name, c.complainant_address, ";
        $q .= "c.offender_name, c.offender_address, c.complaint_type, ";
        $q .= "c.date_filed as display_date, '' as hearing_time, c.status, c.date_filed ";
        $q .= "FROM cases c ";
        $q .= "WHERE c.status = 'Settled'";
        $params = [];

        if ($start_date) {
            $q .= " AND DATE(c.date_filed) >= ?";
            $params[] = $start_date;
        }
        if ($end_date) {
            $q .= " AND DATE(c.date_filed) <= ?";
            $params[] = $end_date;
        }

        $q .= " ORDER BY c.date_filed DESC";

        $stmt = $pdo->prepare($q);
        $stmt->execute($params);
        $reports = $stmt->fetchAll(PDO::FETCH_ASSOC);

    } elseif ($type === 'unsettled') {
        // Unsettled Cases Report - filter cases with status 'Pending' or 'Unsettled' by date_filed
        $q = "SELECT c.case_number, c.complainant_name, c.complainant_address, ";
        $q .= "c.offender_name, c.offender_address, c.complaint_type, ";
        $q .= "c.date_filed as display_date, '' as hearing_time, c.status, c.date_filed ";
        $q .= "FROM cases c ";
        $q .= "WHERE c.status IN ('Pending', 'Unsettled')";
        $params = [];

        if ($start_date) {
            $q .= " AND DATE(c.date_filed) >= ?";
            $params[] = $start_date;
        }
        if ($end_date) {
            $q .= " AND DATE(c.date_filed) <= ?";
            $params[] = $end_date;
        }

        $q .= " ORDER BY c.date_filed DESC";

        $stmt = $pdo->prepare($q);
        $stmt->execute($params);
        $reports = $stmt->fetchAll(PDO::FETCH_ASSOC);

    } else {
        // Default/Monthly Case Report - all cases within date range
        $q = "SELECT c.case_number, c.complainant_name, c.complainant_address, ";
        $q .= "c.offender_name, c.offender_address, c.complaint_type, ";
        $q .= "COALESCE(h.hearing_date, c.date_filed) as display_date, ";
        $q .= "h.time as hearing_time, c.status, c.date_filed ";
        $q .= "FROM cases c ";
        $q .= "LEFT JOIN hearing_schedules h ON c.id = h.case_id ";
        $q .= "WHERE 1=1";
        $params = [];

        if ($start_date) {
            $q .= " AND DATE(COALESCE(h.hearing_date, c.date_filed)) >= ?";
            $params[] = $start_date;
        }
        if ($end_date) {
            $q .= " AND DATE(COALESCE(h.hearing_date, c.date_filed)) <= ?";
            $params[] = $end_date;
        }

        $q .= " ORDER BY display_date DESC";

        $stmt = $pdo->prepare($q);
        $stmt->execute($params);
        $reports = $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    echo json_encode([
        "reports" => $reports,
        "username" => $_SESSION["username"],
        "total" => count($reports)
    ]);

} catch (PDOException $e) {
    echo json_encode(["error" => "Database error: " . $e->getMessage()]);
}
?>
