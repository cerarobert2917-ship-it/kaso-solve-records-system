let allCases = [];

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

    let currentFilter = 'All';
    let currentSearch = '';

    const casesTableBody = document.getElementById('casesTableBody');
    const searchInput = document.getElementById('searchInput');
    const filterPills = document.querySelectorAll('.filter-pill');

    function loadCases() {
        const avatar = document.getElementById('user-avatar');
        
        casesTableBody.innerHTML = `<tr><td colspan="9" style="text-align: center;">Loading cases...</td></tr>`;

        let url = `../../backend/api_cases.php?filter=${encodeURIComponent(currentFilter)}`;
        if (currentSearch.trim() !== '') {
            url += `&search=${encodeURIComponent(currentSearch)}`;
        }

        fetch(url)
            .then(res => res.json())
            .then(data => {
                if (data.error) {
                    casesTableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: red;">Error: ${data.error}</td></tr>`;
                    return;
                }
                
                if (data.username && avatar) {
                    avatar.textContent = data.username.charAt(0).toUpperCase();
                }

                allCases = data.cases || [];

                // Pre-fill next case number in add modal
                const caseInput = document.getElementById('case_number');
                if (caseInput && !caseInput.value) {
                    caseInput.value = generateNextCaseNumber();
                }

                casesTableBody.innerHTML = '';
                if (allCases.length === 0) {
                    casesTableBody.innerHTML = `<tr><td colspan="9" style="text-align: center;">No case records found.</td></tr>`;
                    return;
                }

                allCases.forEach(c => {
                    const statusClass = c.status.toLowerCase();
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${escapeHtml(c.case_number)}</td>
                        <td>${escapeHtml(c.complainant_name)}</td>
                        <td>${escapeHtml(c.complainant_address || '')}</td>
                        <td>${escapeHtml(c.offender_name)}</td>
                        <td>${escapeHtml(c.offender_address || '')}</td>
                        <td>${escapeHtml(c.complaint_type)}</td>
                        <td>${escapeHtml(c.date_filed)}</td>
                        <td><span class="badge status-${statusClass}">${escapeHtml(c.status)}</span></td>
                        <td>
                            <div class="action-icons">
                                <button class="action-btn btn-view" title="View" onclick='viewCase(${JSON.stringify(c).replace(/'/g, "&apos;")})'><i class="fas fa-eye"></i></button>
                                <button class="action-btn btn-edit" title="Edit" onclick='editCase(${JSON.stringify(c).replace(/'/g, "&apos;")})'><i class="fas fa-pen"></i></button>
                                <button class="action-btn btn-delete" title="Delete" onclick="deleteCase(${c.id})"><i class="fas fa-trash"></i></button>
                            </div>
                        </td>
                    `;
                    casesTableBody.appendChild(tr);
                });
            })
            .catch(err => {
                console.error(err);
                casesTableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: red;">Failed to load cases.</td></tr>`;
            });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value;
            loadCases();
        });
    }

    if (filterPills) {
        filterPills.forEach(pill => {
            pill.addEventListener('click', () => {
                filterPills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                currentFilter = pill.getAttribute('data-filter');
                loadCases();
            });
        });
    }

    loadCases();

    window.reloadCases = loadCases;

    const btnAddCase = document.getElementById('btnAddCase');
    if (btnAddCase) {
        btnAddCase.addEventListener('click', () => {
            const caseInput = document.getElementById('case_number');
            if (caseInput) {
                caseInput.value = generateNextCaseNumber();
            }
            document.getElementById('addCaseModal').classList.add('active');
        });
    }

    const editForm = document.getElementById('editCaseForm');
    if (editForm) {
        editForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(this);

            fetch('../../backend/update_case.php', {
                method: 'POST',
                body: formData
            })
            .then(res => res.json())
            .then(data => {
                if(data.success) {
                    alert('Case updated successfully!');
                    closeModal('editCaseModal');
                    loadCases();
                } else {
                    alert('Error updating case: ' + (data.error || 'Unknown error'));
                }
            })
            .catch(err => {
                console.error(err);
                alert('Failed to update case.');
            });
        });
    }
});

function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

function viewCase(c) {
    document.getElementById('view_case_number').textContent = c.case_number;
    document.getElementById('view_complainant').textContent = c.complainant_name;
    document.getElementById('view_complainant_address').textContent = c.complainant_address;
    document.getElementById('view_offender').textContent = c.offender_name;
    document.getElementById('view_offender_address').textContent = c.offender_address;
    document.getElementById('view_type').textContent = c.complaint_type;
    document.getElementById('view_date').textContent = c.date_filed;
    document.getElementById('view_status').textContent = c.status;
    openModal('viewCaseModal');
}

function editCase(c) {
    document.getElementById('edit_case_id').value = c.id;
    document.getElementById('edit_case_number').value = c.case_number;
    document.getElementById('edit_complainant_name').value = c.complainant_name;
    document.getElementById('edit_complainant_address').value = c.complainant_address;
    document.getElementById('edit_offender_name').value = c.offender_name;
    document.getElementById('edit_offender_address').value = c.offender_address;
    document.getElementById('edit_complaint_type').value = c.complaint_type;
    document.getElementById('edit_date_filed').value = c.date_filed;
    document.getElementById('edit_status').value = c.status;
    openModal('editCaseModal');
}

function deleteCase(id) {
    if (confirm("Are you sure you want to delete this case?")) {
        const formData = new FormData();
        formData.append('id', id);

        fetch('../../backend/delete_case.php', {
            method: 'POST',
            body: formData
        })
        .then(res => res.json())
        .then(data => {
            if(data.success) {
                alert('Case deleted successfully!');
                if (window.reloadCases) window.reloadCases();
            } else {
                alert('Error deleting case: ' + (data.error || 'Unknown error'));
            }
        })
        .catch(err => {
            console.error(err);
            alert('Failed to delete case.');
        });
    }
}

function generateNextCaseNumber() {
    const currentYear = new Date().getFullYear();

    if (!allCases || allCases.length === 0) {
        return `${currentYear}-001`;
    }

    let maxCase = null;
    allCases.forEach(c => {
        const match = String(c.case_number).match(/^(\d{4})-(\d{3,})$/);
        if (match) {
            const year = parseInt(match[1], 10);
            const seq = parseInt(match[2], 10);
            if (!maxCase || year > maxCase.year || (year === maxCase.year && seq > maxCase.seq)) {
                maxCase = { year, seq };
            }
        }
    });

    if (!maxCase) {
        return `${currentYear}-001`;
    }

    if (maxCase.year === currentYear) {
        const nextSeq = maxCase.seq + 1;
        return `${currentYear}-${String(nextSeq).padStart(3, '0')}`;
    }

    return `${currentYear}-001`;
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    if (modalId === 'addCaseModal') {
        const caseInput = document.getElementById('case_number');
        if (caseInput) {
            caseInput.value = generateNextCaseNumber();
        }
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}
