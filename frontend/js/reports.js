document.addEventListener('DOMContentLoaded', () => {
    // Verify user is logged in before loading page content
    fetch('../../backend/auth_check.php', { credentials: 'same-origin' })
        .then(response => {
            if (!response.ok) {
                window.location.href = 'login.html';
                return;
            }
        })
        .catch(() => {
            window.location.href = 'login.html';
        });

    const reportsTableBody = document.getElementById('reportsTableBody');
    const reportTypeSelect = document.getElementById('reportTypeSelect');

    function escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function generateReport() {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        const reportType = reportTypeSelect.value;

        if (!startDate || !endDate) {
            reportsTableBody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: red;">Please select both start and end dates.</td></tr>';
            return;
        }

        let url = `../../backend/api_reports.php?start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}&type=${encodeURIComponent(reportType)}`;

        reportsTableBody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Loading report...</td></tr>';

        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data.error) {
                    reportsTableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: red;">Error: ${escapeHtml(data.error)}</td></tr>`;
                    return;
                }

                let reports = data.reports || [];
                reportsTableBody.innerHTML = '';

                if (reports.length === 0) {
                    reportsTableBody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No reports found for the selected criteria.</td></tr>';
                    return;
                }

                reports.forEach(report => {
                    const tr = document.createElement('tr');
                    // For hearing schedule reports, use hearing_date; for others use display_date or date_filed
                    const displayDate = report.hearing_date || report.display_date || report.date_filed || '';
                    const reportStatus = report.status || (reportType === 'hearing_schedule' ? 'Scheduled' : 'Pending');
                    tr.innerHTML = `
                        <td>${escapeHtml(report.case_number)}</td>
                        <td>${escapeHtml(report.complainant_name)}</td>
                        <td>${escapeHtml(report.complainant_address || 'N/A')}</td>
                        <td>${escapeHtml(report.offender_name)}</td>
                        <td>${escapeHtml(report.offender_address || 'N/A')}</td>
                        <td>${escapeHtml(report.complaint_type)}</td>
                        <td>${escapeHtml(displayDate)}</td>
                        <td>${escapeHtml(report.hearing_time || '-')}</td>
                        <td><span class="badge status-${getStatusClass(reportStatus)}">${escapeHtml(reportStatus)}</span></td>
                    `;
                    reportsTableBody.appendChild(tr);
                });
            })
            .catch(err => {
                console.error('Error loading reports:', err);
                reportsTableBody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: red;">Failed to load reports.</td></tr>';
            });
    }

    function getStatusClass(status) {
        switch(status) {
            case 'Settled':
                return 'settled';
            case 'Completed':
                return 'completed';
            case 'Pending':
                return 'pending';
            case 'Unsettled':
                return 'unsettled';
            case 'Scheduled':
                return 'scheduled';
            case 'Cancelled':
                return 'unsettled';
            case 'Rescheduled':
                return 'pending';
            default:
                return 'pending';
        }
    }

    window.generateReport = generateReport;

    function printReport() {
        const printContents = document.querySelector('.report-table').outerHTML;
        const originalContents = document.body.innerHTML;

        document.body.innerHTML = `
            <html>
                <head>
                    <title>Kaso-Solve Report</title>
                    <style>
                        body { 
                            padding: 10px; 
                            margin: 0; 
                            font-family: Arial, sans-serif;
                            background-color: white;
                        }
                        table { 
                            width: 100%; 
                            border-collapse: collapse; 
                            margin: 0;
                        }
                        th, td { 
                            border: 1px solid #ddd; 
                            padding: 8px; 
                            text-align: left; 
                            font-size: 12px;
                        }
                        th { 
                            background-color: #2e7d32; 
                            color: white; 
                            font-weight: bold;
                        }
                        tr:nth-child(even) { 
                            background-color: #f2f2f2; 
                        }
                        .no-print { display: none; }
                    </style>
                </head>
                <body>
                    ${printContents}
                </body>
            </html>
        `;

        window.print();
        document.body.innerHTML = originalContents;
        location.reload();
    }

    window.printReport = printReport;

    // Load initial report if dates are pre-filled
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('endDate');
    if (startDate && endDate && startDate.value && endDate.value) {
        generateReport();
    }
});