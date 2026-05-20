document.addEventListener('DOMContentLoaded', () => {
    // Verify user is logged in before loading protected content
    fetch('../../backend/auth_check.php', { credentials: 'same-origin' })
        .then(response => {
            if (!response.ok) {
                window.location.href = 'login.html';
                throw new Error('Not authenticated');
            }
            // Load dashboard data after auth check passes
            loadDashboardData();
        })
        .catch(() => {
            window.location.href = 'login.html';
        });
});

function loadDashboardData() {
    fetch('../../backend/api_dashboard.php', { credentials: 'same-origin' })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                console.error('Dashboard error:', data.error);
                return;
            }

            // Update metric cards
            document.getElementById('val-total').textContent = data.totalCases ?? 0;
            document.getElementById('val-pending').textContent = data.pending ?? 0;
            document.getElementById('val-settled').textContent = data.settled ?? 0;
            document.getElementById('val-upcoming').textContent = data.upcomingHearings ?? 0;

            // Update user avatar
            const avatar = document.getElementById('user-avatar');
            if (avatar && data.username) {
                avatar.textContent = data.username.charAt(0).toUpperCase();
            }

            // Update bar chart with real monthly data
            if (window.barChart && data.monthlyCounts) {
                window.barChart.data.datasets[0].data = data.monthlyCounts;
                window.barChart.update();
            }

            // Update pie chart with real status distribution
            if (window.pieChart) {
                window.pieChart.data.datasets[0].data = [
                    data.settled ?? 0,
                    data.pending ?? 0,
                    data.unsettled ?? 0
                ];
                window.pieChart.update();
            }
        })
        .catch(err => console.error('Error loading dashboard:', err));
}