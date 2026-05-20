<?php
// Test the database portion of upload_document.php
session_start();
$_SESSION['user_id'] = 1;
$_SESSION['username'] = 'admin';

require_once 'config.php';

// Simulate having successfully uploaded a file
$document_title = 'Test Document';
$case_reference = '2026-001';
$status = 'Pending Approval';
$fileName = 'test_file.pdf';

// Look up case by case_number
$stmt = $pdo->prepare("SELECT id FROM cases WHERE case_number = ?");
$stmt->execute([$case_reference]);
$case = $stmt->fetch();

$case_id = $case ? $case['id'] : null;
$case_ref = $case_reference;

echo "Case lookup: case_reference='$case_reference', case_id=$case_id\n";

if (!$case_id) {
    echo "ERROR: Case not found for case_number: $case_reference\n";
    exit();
}

// Try to insert into database
try {
    $stmt = $pdo->prepare("INSERT INTO documents (document_name, file_path, case_id, case_reference, date_uploaded, status) VALUES (?, ?, ?, ?, NOW(), ?)");
    $result = $stmt->execute([$document_title, $fileName, $case_id, $case_ref, $status]);
    
    if ($result) {
        echo "SUCCESS: Document inserted into database\n";
        $lastId = $pdo->lastInsertId();
        echo "Last insert ID: $lastId\n";
    } else {
        echo "ERROR: Database insert failed\n";
        $errorInfo = $stmt->errorInfo();
        print_r($errorInfo);
    }
} catch (PDOException $e) {
    echo "ERROR: PDOException: " . $e->getMessage() . "\n";
}
?>