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

    const firstHearingBody = document.getElementById('firstHearingBody');
    const secondHearingBody = document.getElementById('secondHearingBody');
    const calendarView = document.getElementById('calendarView');
    const tableView = document.getElementById('tableView');

    const btnTable = document.getElementById('btn-view-table');
    const btnCalendar = document.getElementById('btn-view-calendar');

    window.allSchedules = [];

    function loadSchedules() {
        const avatar = document.getElementById('user-avatar');
        
        firstHearingBody.innerHTML = `<tr><td colspan="9" style="text-align: center;">Loading schedules...</td></tr>`;
        secondHearingBody.innerHTML = `<tr><td colspan="9" style="text-align: center;">Loading schedules...</td></tr>`;

        fetch('../../backend/api_schedules.php')
            .then(res => res.json())
            .then(data => {
                if (data.error) {
                    firstHearingBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: red;">Error: ${data.error}</td></tr>`;
                    secondHearingBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: red;">Error: ${data.error}</td></tr>`;
                    return;
                }
                
                if (data.username && avatar) {
                    avatar.textContent = data.username.charAt(0).toUpperCase();
                }

                window.allSchedules = data.schedules || [];
                
                const firstHearings = window.allSchedules.filter(s => s.hearing_phase === 'First Hearing');
                const secondHearings = window.allSchedules.filter(s => s.hearing_phase === 'Second Hearing');
                
                renderTable(firstHearings, firstHearingBody);
                renderTable(secondHearings, secondHearingBody);
                renderCalendar(window.allSchedules);
            })
            .catch(err => {
                console.error(err);
                firstHearingBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: red;">Failed to load schedules.</td></tr>`;
                secondHearingBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: red;">Failed to load schedules.</td></tr>`;
            });
    }

    function renderTable(schedules, tbody) {
        tbody.innerHTML = '';
        if (schedules.length === 0) {
            tbody.innerHTML = `<tr><td colspan="9" style="text-align: center;">No schedules found.</td></tr>`;
            return;
        }

        schedules.forEach(hs => {
            const hearingStatus = hs.status || 'Scheduled';
            const statusClass = hearingStatus.toLowerCase();
            const timeFormatted = new Date('1970-01-01T' + hs.time + 'Z').toLocaleTimeString('en-US', {timeZone:'UTC',hour12:true,hour:'numeric',minute:'numeric'});
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${escapeHtml(hs.case_number)}</td>
                <td>${escapeHtml(hs.complainant_name)}</td>
                <td>${escapeHtml(hs.complainant_address || '')}</td>
                <td>${escapeHtml(hs.offender_name)}</td>
                <td>${escapeHtml(hs.offender_address || '')}</td>
                <td>${escapeHtml(hs.hearing_type)}</td>
                <td>${escapeHtml(hs.hearing_date)}</td>
                <td>${timeFormatted}</td>
                <td>${escapeHtml(hs.lupon_name || 'Unassigned')}</td>
                <td><span class="badge status-${statusClass}">${escapeHtml(hearingStatus)}</span></td>
                <td>
                    <div class="action-icons">
                        <button class="action-btn btn-view" title="View" onclick='viewSchedule(${JSON.stringify(hs).replace(/'/g, "&apos;")})'><i class="fas fa-eye"></i></button>
                        <button class="action-btn btn-edit" title="Edit" onclick='editSchedule(${JSON.stringify(hs).replace(/'/g, "&apos;")})'><i class="fas fa-pen"></i></button>
                        <button class="action-btn btn-delete" title="Delete" onclick="deleteSchedule(${hs.id})"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function renderCalendar(schedules) {
        const monthSelect = document.getElementById('monthSelect');
        const yearSelect = document.getElementById('yearSelect');
        
        const currentDate = new Date();
        const month = monthSelect ? parseInt(monthSelect.value) : currentDate.getMonth();
        const year = yearSelect ? parseInt(yearSelect.value) : currentDate.getFullYear();
        
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        
        let html = `
            <div class='calendar-card'>
                <div class='calendar-header'><h2>${monthNames[month]} ${year}</h2></div>
                <div class='calendar-grid'>
        `;
        
        const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        daysOfWeek.forEach(d => html += `<div class='calendar-day-header'>${d}</div>`);
        
        for (let i = 0; i < firstDay; i++) {
            html += `<div class='calendar-cell empty'></div>`;
        }
        
        for (let day = 1; day <= daysInMonth; day++) {
            const dStr = String(day).padStart(2, '0');
            const mStr = String(month + 1).padStart(2, '0');
            const dateStr = `${year}-${mStr}-${dStr}`;
            
            const dayEvents = schedules.filter(s => s.hearing_date === dateStr);
            
            html += `<div class='calendar-cell'><span class='date-num'>${day}</span>`;
            dayEvents.forEach(e => {
                const timeStr = new Date('1970-01-01T' + e.time + 'Z').toLocaleTimeString('en-US', {timeZone:'UTC',hour12:true,hour:'numeric',minute:'numeric'});
                html += `<div class='event-pill'>${escapeHtml(e.case_number)} (${timeStr})</div>`;
            });
            html += `</div>`;
        }
        
         const totalCells = firstDay + daysInMonth;
        const remainder = totalCells % 7;
        if (remainder > 0) {
            for (let i = 0; i < (7 - remainder); i++) {
                html += `<div class='calendar-cell empty'></div>`;
            }
        }
        
        html += `</div></div>`;
        
        const calendarContent = document.getElementById('calendarContent');
        if (calendarContent) {
            calendarContent.innerHTML = html;
        }
    }

    btnTable.addEventListener('click', (e) => {
        e.preventDefault();
        btnTable.classList.add('active');
        btnCalendar.classList.remove('active');
        tableView.style.display = 'block';
        calendarView.style.display = 'none';
        document.getElementById('add_view_return').value = 'table';
    });

    btnCalendar.addEventListener('click', (e) => {
        e.preventDefault();
        btnCalendar.classList.add('active');
        btnTable.classList.remove('active');
        tableView.style.display = 'none';
        calendarView.style.display = 'block';
        document.getElementById('add_view_return').value = 'calendar';
    });
    
    // Add event listeners for month/year dropdowns
    const monthSelect = document.getElementById('monthSelect');
    const yearSelect = document.getElementById('yearSelect');
    
    if (monthSelect) {
        monthSelect.addEventListener('change', () => {
            renderCalendar(window.allSchedules);
        });
    }
    
    if (yearSelect) {
        yearSelect.addEventListener('change', () => {
            renderCalendar(window.allSchedules);
        });
    }
    
    // Set default selections to current month/year
    const now = new Date();
    if (monthSelect) {
        monthSelect.value = now.getMonth();
    }
    if (yearSelect) {
        yearSelect.value = now.getFullYear();
    }

    loadSchedules();
    
    // Expose to global scope for delete and other functions
    window.reloadSchedules = loadSchedules;

    const btnAddSchedule = document.getElementById('btnAddSchedule');
    if (btnAddSchedule) {
        btnAddSchedule.addEventListener('click', () => {
            const caseInput = document.getElementById('add_case_number');
            if (caseInput) {
                caseInput.value = generateNextCaseNumber();
            }
            document.getElementById('addScheduleModal').classList.add('active');
        });
    }

    // Auto-fill case details when case number changes
    const addCaseNumberInput = document.getElementById('add_case_number');
    if (addCaseNumberInput) {
        addCaseNumberInput.addEventListener('blur', function() {
            const caseNum = this.value.trim();
            if (!caseNum) return;

            fetch('../../backend/api_lookup_case.php?case_number=' + encodeURIComponent(caseNum))
                .then(res => res.json())
                .then(data => {
                    if (data.success && data.case) {
                        const c = data.case;
                        document.getElementById('add_complainant').value = c.complainant_name || '';
                        document.getElementById('add_complainant_address').value = c.complainant_address || '';
                        document.getElementById('add_offender').value = c.offender_name || '';
                        document.getElementById('add_offender_address').value = c.offender_address || '';
                        document.getElementById('add_complaint_type').value = c.complaint_type || '';
                        const statusSelect = document.querySelector('#addScheduleForm select[name="status"]');
                        if (statusSelect && c.status) {
                            statusSelect.value = c.status;
                        }
                    }
                })
                .catch(err => console.error('Case lookup error:', err));
        });
    }

    const addForm = document.getElementById('addScheduleForm');
    if (addForm) {
        addForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            fetch('../../backend/update_schedule.php', {
                method: 'POST',
                body: formData
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    alert('Schedule successfully added to the database!');
                    closeModal('addScheduleModal');
                    loadSchedules();
                    addForm.reset();
                } else {
                    alert('Error adding schedule: ' + data.error);
                }
            })
            .catch(err => alert('Network error connecting to PHP backend'));
        });
    }

    const editForm = document.getElementById('editScheduleForm');
    if (editForm) {
        editForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            fetch('../../backend/update_schedule.php', {
                method: 'POST',
                body: formData
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    alert('Schedule successfully updated in the database!');
                    closeModal('editScheduleModal');
                    loadSchedules();
                } else {
                    alert('Error updating schedule: ' + data.error);
                }
            })
            .catch(err => alert('Network error connecting to PHP backend'));
        });
    }

    // Check URL params for view (e.g. ?view=calendar) from add handler
    const urlParams = new URLSearchParams(window.location.search);
    if(urlParams.get('view') === 'calendar') {
        btnCalendar.click();
    }
});

// Toggle Witness Information Section (Collapsible)
function toggleWitnessSection() {
    const section = document.getElementById('witnessSection');
    const content = document.getElementById('witnessContent');
    
    if (section.classList.contains('collapsed')) {
        section.classList.remove('collapsed');
        content.classList.add('expanded');
    } else {
        section.classList.add('collapsed');
        content.classList.remove('expanded');
    }
}

function toggleWitnessSectionEdit() {
    const section = document.getElementById('witnessSectionEdit');
    const content = document.getElementById('witnessContentEdit');
    
    if (section.classList.contains('collapsed')) {
        section.classList.remove('collapsed');
        content.classList.add('expanded');
    } else {
        section.classList.add('collapsed');
        content.classList.remove('expanded');
    }
}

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

function viewSchedule(hs) {
    // Show modal with loading state
    openModal('viewScheduleModal');
    
    // Clear previous content
    const modalHeader = document.querySelector('#viewScheduleModal .modal-header h2');
    modalHeader.innerHTML = '<i class="fas fa-sync fa-spin"></i> Loading...';
    
    document.getElementById('view_hs_case_number').textContent = '';
    document.getElementById('view_hs_complainant').textContent = '';
    document.getElementById('view_hs_complainant_address').textContent = '';
    document.getElementById('view_hs_offender').textContent = '';
    document.getElementById('view_hs_offender_address').textContent = '';
    document.getElementById('view_hs_complaint_type').textContent = '';
    document.getElementById('view_hs_date_filed').textContent = '';
    document.getElementById('view_hs_case_status').innerHTML = '';
    document.getElementById('hearing-details-body').innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 1rem;">Loading...</td></tr>';
    document.getElementById('witness-info-container').innerHTML = '<div class="no-data-message">Loading witness info...</div>';

    fetch(`../../backend/api_case_details.php?case_id=${hs.case_id}`)
        .then(res => res.json())
        .then(data => {
            if (!data.success) {
                alert('Error loading case details: ' + data.error);
                closeModal('viewScheduleModal');
                return;
            }

            const c = data.case;

            modalHeader.innerHTML = '<i class="fas fa-calendar-check"></i> Hearing Details - Case #' + c.case_number;

            // Case Info
            document.getElementById('view_hs_case_number').textContent = c.case_number;
            document.getElementById('view_hs_complainant').textContent = c.complainant_name;
            document.getElementById('view_hs_complainant_address').textContent = c.complainant_address || 'N/A';
            document.getElementById('view_hs_offender').textContent = c.offender_name;
            document.getElementById('view_hs_offender_address').textContent = c.offender_address || 'N/A';
            document.getElementById('view_hs_complaint_type').textContent = c.complaint_type;
            document.getElementById('view_hs_date_filed').textContent = formatDate(c.date_filed);
            
            const statusBadge = c.status ? `<span class="badge status-${c.status.toLowerCase()}">${escapeHtml(c.status)}</span>` : '';
            document.getElementById('view_hs_case_status').innerHTML = statusBadge;

            // Hearing Info
            renderHearings([hs, ...data.hearings.filter(h => h.id !== hs.id)]);

            // Witness Info
            renderWitnessDocuments(data.witness_documents, data.witnesses);
        })
        .catch(err => {
            console.error('Error loading case details:', err);
            alert('Failed to load hearing details');
            closeModal('viewScheduleModal');
        });
}

function renderHearings(hearings) {
    const tbody = document.getElementById('hearing-details-body');
    
    if (!hearings || hearings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 1rem;">No hearings scheduled</td></tr>';
        return;
    }

    tbody.innerHTML = hearings.map(h => {
        const timeStr = new Date('1970-01-01T' + h.time + 'Z').toLocaleTimeString('en-US', {timeZone:'UTC',hour12:true,hour:'numeric',minute:'numeric'});
        const statusClass = (h.status || 'scheduled').toLowerCase();
        return `
            <tr>
                <td>${formatDate(h.hearing_date)}</td>
                <td>${timeStr}</td>
                <td>${escapeHtml(h.hearing_type)}</td>
                <td>${escapeHtml(h.hearing_phase || 'First Hearing')}</td>
                <td>${escapeHtml(h.lupon_name || 'Unassigned')}</td>
                <td><span class="hearing-status status-${statusClass}">${escapeHtml(h.status || 'Scheduled')}</span></td>
            </tr>
        `;
    }).join('');
}

function renderWitnessDocuments(witnessDocs, witnesses) {
    const container = document.getElementById('witness-info-container');

    const hasDocs = witnessDocs && witnessDocs.length > 0;
    const hasWitnesses = witnesses && witnesses.length > 0;

    if (!hasDocs && !hasWitnesses) {
        container.innerHTML = '<div class="no-data-message">No witness statements available</div>';
        return;
    }

    let html = '';

    if (hasDocs) {
        html += '<div style="margin-bottom: 1rem;">';
        html += '<h4 style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.75rem; text-transform: uppercase; letter-spacing: 0.5px;">';
        html += '<i class="fas fa-file-alt"></i> Witness Documents';
        html += '</h4>';
        
        html += witnessDocs.map(doc => `
            <div class="witness-item">
                <div class="witness-icon">
                    <i class="fas ${getDocumentIcon(doc.file_path)}"></i>
                </div>
                <div class="witness-details">
                    <div class="witness-name">${escapeHtml(doc.document_name)}</div>
                    <div class="witness-type">Uploaded: ${formatDate(doc.date_uploaded)} • Status: ${escapeHtml(doc.status)}</div>
                </div>
                <button class="witness-action" onclick='window.open("../../backend/download_document.php?file=${encodeURIComponent(doc.file_path)}", "_blank")'>
                    <i class="fas fa-download"></i> Download
                </button>
            </div>
        `).join('');
        html += '</div>';
    }

    if (hasWitnesses) {
        html += '<div>';
        html += '<h4 style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.75rem; text-transform: uppercase; letter-spacing: 0.5px;">';
        html += '<i class="fas fa-user-friends"></i> Registered Witnesses';
        html += '</h4>';
        
        html += witnesses.map(w => `
            <div class="witness-item">
                <div class="witness-icon">
                    <i class="fas fa-user"></i>
                </div>
                <div class="witness-details">
                    <div class="witness-name">${escapeHtml(w.full_name)}</div>
                    <div class="witness-type">
                        ${w.address ? '📍 ' + escapeHtml(w.address) + '<br>' : ''}
                        ${w.contact_number ? '📞 ' + escapeHtml(w.contact_number) + '<br>' : ''}
                        ${w.statement ? '📝 ' + escapeHtml(w.statement.substring(0, 100)) + (w.statement.length > 100 ? '...' : '') : ''}
                    </div>
                </div>
            </div>
        `).join('');
        html += '</div>';
    }

    container.innerHTML = html;
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function getDocumentIcon(filePath) {
    if (!filePath) return 'fa-file';
    const ext = filePath.toLowerCase();
    if (ext.endsWith('.pdf')) return 'fa-file-pdf';
    if (ext.endsWith('.jpg') || ext.endsWith('.jpeg') || ext.endsWith('.png')) return 'fa-file-image';
    if (ext.endsWith('.doc') || ext.endsWith('.docx')) return 'fa-file-word';
    return 'fa-file';
}

function editSchedule(hs) {
    document.getElementById('edit_sched_id').value = hs.id;
    document.getElementById('edit_case_id').value = hs.case_id;
    document.getElementById('edit_case_number').value = hs.case_number;
    document.getElementById('edit_complainant').value = hs.complainant_name || '';
    document.getElementById('edit_complainant_address').value = hs.complainant_address || '';
    document.getElementById('edit_offender').value = hs.offender_name || '';
    document.getElementById('edit_offender_address').value = hs.offender_address || '';
    document.getElementById('edit_hearing_date').value = hs.hearing_date;
    document.getElementById('edit_time').value = hs.time;
    document.getElementById('edit_lupon_name').value = hs.lupon_name || '';
    document.getElementById('edit_hearing_type').value = hs.hearing_type;
    document.getElementById('edit_status').value = hs.status || 'Scheduled';
    document.getElementById('edit_hearing_phase').value = hs.hearing_phase || 'First Hearing';

    // Load witness data for this case
    fetch(`../../backend/api_case_details.php?case_id=${hs.case_id}`)
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                const witnesses = data.witnesses || [];
                if (witnesses.length > 0) {
                    const w = witnesses[0]; // Use first witness
                    document.getElementById('edit_witness_id').value = w.id;
                    document.getElementById('edit_witness_name').value = w.full_name || '';
                    document.getElementById('edit_witness_address').value = w.address || '';
                    document.getElementById('edit_witness_statement').value = w.statement || '';
                } else {
                    document.getElementById('edit_witness_id').value = '';
                    document.getElementById('edit_witness_name').value = '';
                    document.getElementById('edit_witness_address').value = '';
                    document.getElementById('edit_witness_statement').value = '';
                }
            }
        })
        .catch(err => console.error('Failed to load witness data:', err));

    openModal('editScheduleModal');
}

function deleteSchedule(id) {
    if (confirm("Are you sure you want to delete this schedule?")) {
        fetch('../../backend/delete_schedule.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: 'id=' + encodeURIComponent(id)
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                alert('Schedule successfully deleted from the database!');
                if (window.reloadSchedules) window.reloadSchedules();
            } else {
                alert('Error deleting schedule.');
            }
        })
        .catch(err => alert('Network error connecting to PHP backend'));
    }
}

function generateNextCaseNumber() {
    const currentYear = new Date().getFullYear();

    // Use allSchedules (visible in hearing schedule table) instead of all cases in DB
    const schedules = window.allSchedules || [];
    if (!schedules || schedules.length === 0) {
        return `${currentYear}-001`;
    }

    let maxCase = null;
    schedules.forEach(s => {
        const match = String(s.case_number).match(/^(\d{4})-(\d{3,})$/);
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
    if (modalId === 'addScheduleModal') {
        const caseInput = document.getElementById('add_case_number');
        if (caseInput) {
            caseInput.value = generateNextCaseNumber();
        }
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}
