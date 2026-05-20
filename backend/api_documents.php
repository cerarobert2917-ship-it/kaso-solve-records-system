<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

try {
    $case_id = $_GET['case_id'] ?? null;

    $query = "SELECT d.id, d.document_name, d.file_path, d.date_uploaded, d.status, d.case_reference, c.case_number 
              FROM documents d 
              LEFT JOIN cases c ON d.case_id = c.id 
              WHERE 1=1";
    $params = [];

    if ($case_id && $case_id !== '') {
        $query .= " AND d.case_id = ?";
        $params[] = $case_id;
    }

    $query .= " ORDER BY d.date_uploaded DESC";

    $stmt = $pdo->prepare($query);
    $stmt->execute($params);
    $documents = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Add status field based on date (recent = Pending Approval, older = Finalized)
    foreach ($documents as &$doc) {
        if (!$doc['status']) {
            $uploadDate = new DateTime($doc['date_uploaded']);
            $now = new DateTime();
            $diff = $now->diff($uploadDate)->days;
            $doc['status'] = ($diff <= 7) ? 'Pending Approval' : 'Finalized';
        }
    }

    echo json_encode(['documents' => $documents, 'username' => $_SESSION['username']]);
} catch (PDOException $e) {
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>