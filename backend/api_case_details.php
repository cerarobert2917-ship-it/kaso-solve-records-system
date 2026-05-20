<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

$caseId = $_GET['case_id'] ?? null;

if (!$caseId) {
    echo json_encode(['success' => false, 'error' => 'Case ID is required']);
    exit();
}

try {
    // Get case details
    $stmt = $pdo->prepare("SELECT * FROM cases WHERE id = ?");
    $stmt->execute([$caseId]);
    $case = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$case) {
        echo json_encode(['success' => false, 'error' => 'Case not found']);
        exit();
    }

    // Get hearings for this case
    $stmt = $pdo->prepare("
        SELECT hs.*, lm.full_name as lupon_name 
        FROM hearing_schedules hs 
        LEFT JOIN lupon_members lm ON hs.lupon_id = lm.id 
        WHERE hs.case_id = ? 
        ORDER BY hs.hearing_date ASC, hs.time ASC
    ");
    $stmt->execute([$caseId]);
    $hearings = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Get witness-related documents (documents with "witness" in name or type)
    $stmt = $pdo->prepare("
        SELECT d.* 
        FROM documents d 
        WHERE d.case_id = ? AND (
            LOWER(d.document_name) LIKE '%witness%' OR 
            LOWER(d.document_name) LIKE '%affidavit%' OR
            LOWER(d.document_name) LIKE '%statement%'
        )
    ");
    $stmt->execute([$caseId]);
    $witnessDocs = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Get witnesses from witnesses table
    $stmt = $pdo->prepare("SELECT * FROM witnesses WHERE case_id = ? ORDER BY id ASC");
    $stmt->execute([$caseId]);
    $witnesses = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'case' => $case,
        'hearings' => $hearings,
        'witness_documents' => $witnessDocs,
        'witnesses' => $witnesses
    ]);

} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
?>
