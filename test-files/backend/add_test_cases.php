<?php
session_start();
require_once 'backend/config.php';

// Add test cases with status Settled and dates in May 2026
$testCases = [
    [
        'case_number' => '2026-100',
        'complainant_name' => 'JohnSey',
        'complainant_address' => 'Brgy. San Juan, Manila',
        'offender_name' => 'Mike Johnson',
        'offender_address' => 'Brgy. Santa Ana, Manila',
        'complaint_type' => 'Noise Complaint',
        'date_filed' => '2026-05-03',
        'status' => 'Settled'
    ],
    [
        'case_number' => '2026-101',
        'complainant_name' => 'Ishi Cryo',
        'complainant_address' => 'Brgy. Pag-asa, Makati',
        'offender_name' => 'Pedro Santos',
        'offender_address' => 'Brgy. Poblacion, Makati',
        'complaint_type' => 'Property Dispute',
        'date_filed' => '2026-05-05',
        'status' => 'Settled'
    ],
    [
        'case_number' => '2026-102',
        'complainant_name' => 'Ishi Xaio',
        'complainant_address' => 'Brgy. Carmona, Makati',
        'offender_name' => 'Maria Clara',
        'offender_address' => 'Brgy. Ubay, Makati',
        'complaint_type' => 'Verbal Altercation',
        'date_filed' => '2026-05-06',
        'status' => 'Settled'
    ],
    [
        'case_number' => '2026-103',
        'complainant_name' => 'Ishi Xiao',
        'complainant_address' => 'Brgy. Obrero, Davao',
        'offender_name' => 'Juan Dela Cruz',
        'offender_address' => 'Brgy. Lanang, Davao',
        'complaint_type' => 'Theft',
        'date_filed' => '2026-05-02',
        'status' => 'Settled'
    ],
    [
        'case_number' => '2026-104',
        'complainant_name' => 'Uzumaki Naruto',
        'complainant_address' => 'Brgy. Konoha, Manila',
        'offender_name' => 'Sasuke Uchiha',
        'offender_address' => 'Brgy. Oto, Manila',
        'complaint_type' => 'Noise Complaint',
        'date_filed' => '2026-05-07',
        'status' => 'Settled'
    ]
];

$inserted = 0;
$stmt = $pdo->prepare("INSERT IGNORE INTO cases (case_number, complainant_name, complainant_address, offender_name, offender_address, complaint_type, date_filed, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");

foreach ($testCases as $case) {
    if ($stmt->execute([
        $case['case_number'],
        $case['complainant_name'],
        $case['complainant_address'],
        $case['offender_name'],
        $case['offender_address'],
        $case['complaint_type'],
        $case['date_filed'],
        $case['status']
    ])) {
        $inserted++;
    }
}

echo "Success: Added $inserted test cases with Settled status (May 2026).";
?>