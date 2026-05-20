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

    const documentsTableBody = document.getElementById('documentsTableBody');
    const searchSelect = document.getElementById('searchInput');
    const addDocumentForm = document.getElementById('addDocumentForm');

    // Document Templates Data
    const documentTemplates = [
        {
            id: 'complaint_form',
            name: 'Complaint Form',
            description: 'Standard complaint form for filing incidents',
            icon: 'fa-file-alt',
            badge: 'Common',
            defaultTitle: 'Complaint Form',
            fields: {
                document_title: 'Complaint Form',
                case_reference: '',
                status: 'Pending Approval'
            }
        },
        {
            id: 'barangay_certification',
            name: 'Barangay Certification',
            description: 'Certificate of barangay clearance or residency',
            icon: 'fa-certificate',
            badge: 'Official',
            defaultTitle: 'Barangay Certification',
            fields: {
                document_title: 'Barangay Certification',
                case_reference: '',
                status: 'Pending Approval'
            }
        },
        {
            id: 'summon_notification',
            name: 'Summon / Notification',
            description: 'Official summon for hearing or mediation',
            icon: 'fa-envelope-open-text',
            badge: 'Legal',
            defaultTitle: 'Summon Notification',
            fields: {
                document_title: 'Summon Notification',
                case_reference: '',
                status: 'Pending Approval'
            }
        },
        {
            id: 'mediation_agreement',
            name: 'Mediation Agreement',
            description: 'Settlement agreement between parties',
            icon: 'fa-handshake',
            badge: 'Important',
            defaultTitle: 'Mediation Agreement',
            fields: {
                document_title: 'Mediation Agreement',
                case_reference: '',
                status: 'Pending Approval'
            }
        },
        {
            id: 'incident_report',
            name: 'Incident Report',
            description: 'Police or barangay incident report form',
            icon: 'fa-file-contract',
            badge: 'Official',
            defaultTitle: 'Incident Report',
            fields: {
                document_title: 'Incident Report',
                case_reference: '',
                status: 'Pending Approval'
            }
        },
        {
            id: 'certificate_completion',
            name: 'Certificate of Completion',
            description: 'Certificate for case settlement completion',
            icon: 'fa-award',
            badge: 'Final',
            defaultTitle: 'Certificate of Completion',
            fields: {
                document_title: 'Certificate of Completion',
                case_reference: '',
                status: 'Finalized'
            }
        },
        {
            id: 'affidavit',
            name: 'Affidavit',
            description: 'Sworn statement affidavit template',
            icon: 'fa-file-signature',
            badge: 'Legal',
            defaultTitle: 'Affidavit',
            fields: {
                document_title: 'Affidavit',
                case_reference: '',
                status: 'Pending Approval'
            }
        },
        {
            id: 'notice_hearing',
            name: 'Notice of Hearing',
            description: 'Official notice for scheduled hearing',
            icon: 'fa-calendar-check',
            badge: 'Official',
            defaultTitle: 'Notice of Hearing',
            fields: {
                document_title: 'Notice of Hearing',
                case_reference: '',
                status: 'Pending Approval'
            }
        }
    ];

    function formatDate(dateStr) {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function loadDocuments(searchQuery = '') {
        let url = '../../backend/api_documents.php';
        
        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data.error) {
                    if (data.error === 'Unauthorized') window.location.href = 'login.html';
                    return;
                }
                
                const avatar = document.getElementById('user-avatar');
                if(avatar && data.username) avatar.textContent = data.username.charAt(0).toUpperCase();

                documentsTableBody.innerHTML = '';
                
                let filteredDocs = data.documents;
                if (searchQuery && searchQuery.trim() !== '') {
                    const query = searchQuery.toLowerCase().trim();
                    filteredDocs = data.documents.filter(doc => {
                        const docName = (doc.document_name || '').toLowerCase();
                        const caseNum = (doc.case_number || doc.case_reference || '').toLowerCase();
                        return docName.includes(query) || caseNum.includes(query);
                    });
                }
                
                if (filteredDocs.length === 0) {
                    documentsTableBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No documents found matching your search.</td></tr>';
                    return;
                }

                filteredDocs.forEach(doc => {
                    const tr = document.createElement('tr');
                    const formattedDate = formatDate(doc.date_uploaded);
                    const statusClass = doc.status === 'Finalized' ? 'status-settled' :
                                      doc.status === 'Pending Approval' ? 'status-pending' :
                                      doc.status === 'For Revision' ? 'status-for-revision' :
                                      doc.status === 'Rejected' ? 'status-rejected' :
                                      doc.status === 'Voided' ? 'status-voided' : 'status-pending';
                    const statusText = doc.status || 'Pending Approval';
                    
                    const docJson = encodeURIComponent(JSON.stringify(doc));
                    tr.innerHTML = '<td>' + escapeHtml(doc.document_name) + '</td>' +
                        '<td>' + escapeHtml(doc.case_number || doc.case_reference || 'N/A') + '</td>' +
                        '<td>' + formattedDate + '</td>' +
                        '<td><span class="badge ' + statusClass + '">' + escapeHtml(statusText) + '</span></td>' +
                        '<td>' +
                            '<div class="action-icons">' +
                                '<button class="action-btn btn-view" title="View" data-doc="' + docJson + '"><i class="fas fa-eye"></i></button>' +
                                '<button class="action-btn btn-edit" title="Edit" data-doc="' + docJson + '"><i class="fas fa-pen"></i></button>' +
                                '<button class="action-btn btn-download" title="Download" data-file="' + escapeHtml(doc.file_path) + '"><i class="fas fa-download"></i></button>' +
                                '<button class="action-btn btn-delete" title="Delete" data-id="' + doc.id + '"><i class="fas fa-trash"></i></button>' +
                            '</div>' +
                        '</td>';
                    documentsTableBody.appendChild(tr);
                });
            })
            .catch(err => console.error('Error loading documents:', err));
    }

    documentsTableBody.addEventListener('click', (e) => {
        const viewBtn = e.target.closest('.btn-view');
        const editBtn = e.target.closest('.btn-edit');
        const downloadBtn = e.target.closest('.btn-download');
        
        if (viewBtn) {
            const doc = JSON.parse(decodeURIComponent(viewBtn.dataset.doc));
            const modal = document.getElementById('viewDocumentModal');
            const content = modal.querySelector('.modal-body');
            content.innerHTML = '<p><strong>Document Name:</strong> ' + escapeHtml(doc.document_name) + '</p>' +
                '<p><strong>Case Number:</strong> ' + escapeHtml(doc.case_number || doc.case_reference || 'N/A') + '</p>' +
                '<p><strong>Date Uploaded:</strong> ' + formatDate(doc.date_uploaded) + '</p>' +
                '<p><strong>Status:</strong> <span class="badge ' + (doc.status === 'Finalized' ? 'status-settled' : doc.status === 'Pending Approval' ? 'status-pending' : doc.status === 'For Revision' ? 'status-for-revision' : doc.status === 'Rejected' ? 'status-rejected' : doc.status === 'Voided' ? 'status-voided' : 'status-pending') + '">' + escapeHtml(doc.status || 'Pending Approval') + '</span></p>' +
                '<p><strong>File:</strong> ' + escapeHtml(doc.file_path || 'N/A') + '</p>';
            
            const fileExt = (doc.file_path || '').toLowerCase();
            if (fileExt.endsWith('.jpg') || fileExt.endsWith('.jpeg') || fileExt.endsWith('.png')) {
                const previewDiv = document.createElement('div');
                previewDiv.style.marginTop = '1rem';
                const img = document.createElement('img');
                img.src = '../../backend/download_document.php?file=' + encodeURIComponent(doc.file_path);
                img.style.maxWidth = '100%';
                img.style.maxHeight = '400px';
                img.style.border = '1px solid #ddd';
                img.style.borderRadius = '8px';
                img.alt = 'Preview';
                img.onerror = function() { this.style.display = 'none'; };
                previewDiv.appendChild(img);
                content.appendChild(previewDiv);
            }
            
            openModal('viewDocumentModal');
        }
        
        if (editBtn) {
            const doc = JSON.parse(decodeURIComponent(editBtn.dataset.doc));
            document.getElementById('edit_document_id').value = doc.id;
            document.getElementById('edit_document_title').value = doc.document_name;
            document.getElementById('edit_case_reference').value = doc.case_number || doc.case_reference || '';
            document.getElementById('edit_status').value = doc.status || 'Pending Approval';
            openModal('editDocumentModal');
        }
        
        if (downloadBtn) {
            const filePath = downloadBtn.dataset.file;
            window.open('../../backend/download_document.php?file=' + encodeURIComponent(filePath), '_blank');
        }
        
        const deleteBtn = e.target.closest('.btn-delete');
        if (deleteBtn) {
            const docId = deleteBtn.dataset.id;
            if (confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
                fetch('../../backend/api_delete_document.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: docId })
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        loadDocuments(searchSelect ? searchSelect.value : '');
                    } else {
                        alert('Error deleting document: ' + data.error);
                    }
                })
                .catch(err => alert('Network error: ' + err.message));
            }
        }
    });
    
    if (searchSelect) {
        searchSelect.addEventListener('input', (e) => {
            loadDocuments(e.target.value);
        });
    }

    loadDocuments();

    if (addDocumentForm) {
        addDocumentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            fetch('../../backend/upload_document.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    closeModal('addDocumentModal');
                    this.reset();
                    loadDocuments();
                } else {
                    alert('Error uploading document: ' + data.error);
                }
            })
            .catch(err => alert('Network error: ' + err.message));
        });
    }

    const editDocumentForm = document.getElementById('editDocumentForm');
    if (editDocumentForm) {
        editDocumentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            fetch('../../backend/update_document.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    closeModal('editDocumentModal');
                    loadDocuments(searchSelect ? searchSelect.value : '');
                } else {
                    alert('Error updating document: ' + data.error);
                }
            })
            .catch(err => alert('Network error: ' + err.message));
        });
    }

    // Render Template Gallery
    function renderTemplates() {
        const gallery = document.getElementById('templateGallery');
        if (!gallery) return;

        gallery.innerHTML = '';
        
        documentTemplates.forEach(template => {
            const card = document.createElement('div');
            card.className = 'template-card';
            card.innerHTML = `
                <div class="template-badge">${template.badge}</div>
                <div class="template-icon">
                    <i class="fas ${template.icon}"></i>
                </div>
                <div class="template-name">${template.name}</div>
                <div class="template-description">${template.description}</div>
            `;
            card.addEventListener('click', () => {
                useTemplate(template);
            });
            gallery.appendChild(card);
        });
    }

    // Use Template - Populate Add Document form
    function useTemplate(template) {
        // Close templates modal
        closeModal('templatesModal');
        
        // Open add document modal
        openModal('addDocumentModal');
        
        // Pre-fill form fields
        if (template.fields.document_title) {
            document.getElementById('document_title').value = template.fields.document_title;
        }
        if (template.fields.case_reference !== undefined) {
            document.getElementById('case_reference').value = template.fields.case_reference;
        }
        if (template.fields.status) {
            document.getElementById('status').value = template.fields.status;
        }
    }

    // Initialize template gallery
    renderTemplates();

    window.reloadDocuments = loadDocuments;
});

function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}
