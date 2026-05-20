<?php
session_start();
require 'config.php';
echo "Database check:\n";
$stmt = $pdo->query('SELECT d.id, d.document_name, d.file_path, d.case_id, c.case_number, d.date_uploaded FROM documents d LEFT JOIN cases c ON d.case_id = c.id ORDER BY d.date_uploaded DESC');
$docs = $stmt->fetchAll();
echo "Total documents: " . count($docs) . "\n\n";
foreach ($docs as $doc) {
    echo "ID: {$doc['id']}\n";
    echo "Name: {$doc['document_name']}\n";
    echo "File: {$doc['file_path']}\n";
    echo "Case: {$doc['case_number']}\n";
    echo "Date: {$doc['date_uploaded']}\n";
    echo "---\n";
}
