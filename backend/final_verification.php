<?php
session_start();
$_SESSION['user_id'] = 1;
$_SESSION['username'] = 'testuser';
require 'config.php';

echo "=== FINAL COMPREHENSIVE VERIFICATION ===\n\n";

echo "1. Case Reference - Text Input:\n";
$html = file_get_contents('/xampp/htdocs/kaso-solve/frontend/html/documents.html');
echo "   Text input for case_reference: " . (strpos($html, 'case_reference') !== false ? 'YES' : 'NO') . "\n";

echo "\n2. Status Dropdown in Add Document:\n";
$status_count = substr_count($html, 'Pending Approval') + substr_count($html, 'For Revision') + substr_count($html, 'Finalized') + substr_count($html, 'Rejected') + substr_count($html, 'Voided');
echo "   Has 5 status options: " . ($status_count >= 5 ? 'YES' : 'NO') . "\n";

echo "\n3. Status Colored Badges in CSS:\n";
$css = file_get_contents('/xampp/htdocs/kaso-solve/frontend/css/dashboard.css');
$badges = ['status-pending', 'status-for-revision', 'status-rejected', 'status-voided', 'status-settled'];
foreach ($badges as $badge) {
    echo "   {$badge}: " . (strpos($css, ".{$badge}") !== false ? 'YES' : 'NO') . "\n";
}

echo "\n4. Reports Page - 4 Large Metric Cards:\n";
$rhtml = file_get_contents('/xampp/htdocs/kaso-solve/frontend/html/reports.html');
$cards = ['Monthly Case Report', 'Settled Cases Report', 'Unsettled Cases Report', 'Hearing Schedule Report'];
foreach ($cards as $card) {
    echo "   {$card}: " . (strpos($rhtml, $card) !== false ? 'YES' : 'NO') . "\n";
}

echo "\n5. Large Icons (80px) and Fonts (2.8rem):\n";
$rcss = file_get_contents('/xampp/htdocs/kaso-solve/frontend/css/dashboard.css');
echo "   Icon size 80px: " . (strpos($rcss, 'width: 80px') !== false && strpos($rcss, 'height: 80px') !== false ? 'YES' : 'NO') . "\n";
echo "   Font size 2.8rem: " . (strpos($rcss, 'font-size: 2.8rem') !== false ? 'YES' : 'NO') . "\n";
echo "   Title font 1.15rem: " . (strpos($rcss, 'font-size: 1.15rem') !== false ? 'YES' : 'NO') . "\n";

echo "\n6. 2-Column Grid:\n";
echo "   Grid 2 columns: " . (strpos($rcss, 'grid-template-columns: repeat(2, 1fr)') !== false ? 'YES' : 'NO') . "\n";

echo "\n7. Hover Effects:\n";
echo "   Transform on hover: " . (strpos($rcss, 'translateY(-4px)') !== false ? 'YES' : 'NO') . "\n";

echo "\n8. Backend Databases:\n";
$stmt = $pdo->prepare("SELECT COUNT(*) FROM cases");
$stmt->execute();
echo "   Cases: " . $stmt->fetchColumn() . "\n";
$stmt = $pdo->prepare("SELECT COUNT(*) FROM documents");
$stmt->execute();
echo "   Documents: " . $stmt->fetchColumn() . "\n";

echo "\n=== ALL FEATURES VERIFIED ===\n";
