<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $id = $_POST['id'] ?? null;
    $document_title = $_POST['document_title'] ?? '';
    $case_reference = $_POST['case_reference'] ?? '';
    $status = $_POST['status'] ?? 'Pending Approval';

    if (!$id) {
        echo json_encode(['success' => false, 'error' => 'Document ID is required']);
        exit();
    }

    if (empty($document_title)) {
        echo json_encode(['success' => false, 'error' => 'Document title is required']);
        exit();
    }

    if (empty($case_reference)) {
        echo json_encode(['success' => false, 'error' => 'Case reference is required']);
        exit();
    }

    try {
        // Look up case by case_number
        $stmt = $pdo->prepare("SELECT id FROM cases WHERE case_number = ?");
        $stmt->execute([$case_reference]);
        $case = $stmt->fetch();
        
        $case_id = $case ? $case['id'] : null;
        $case_ref = $case_reference;
        
        $allowedStatuses = ['Pending Approval', 'For Revision', 'Finalized', 'Rejected', 'Voided'];
        if (!in_array($status, $allowedStatuses)) {
            echo json_encode(['success' => false, 'error' => 'Invalid status value']);
            exit();
        }

        // Update document
        $stmt = $pdo->prepare("UPDATE documents SET document_name = ?, case_id = ?, case_reference = ?, status = ? WHERE id = ?");
        if ($stmt->execute([$document_title, $case_id, $case_ref, $status, $id])) {
            echo json_encode(['success' => true, 'message' => 'Document updated successfully']);
        } else {
            echo json_encode(['success' => false, 'error' => 'Database update error']);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Invalid request method']);
}
?>