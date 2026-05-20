// ── Switch between PHP and Laravel backend ──
const USE_LARAVEL = true; // true = Laravel, false = old PHP backend

const BASE = USE_LARAVEL
  ? 'http://localhost:8000/api'       // Laravel dev server
  : '/kaso-solve/backend';             // Original PHP backend (XAMPP)

const handleRes = async (res) => {
  if (res.status === 401 || res.status === 403) {
    window.location.replace('/kaso-solve/frontend/login');
    return null;
  }
  let d;
  try { d = await res.json(); } catch { return null; }
  if (!res.ok) throw new Error(d?.error || d?.message || JSON.stringify(d) || `HTTP ${res.status}`);
  return d;
};

const fetchOpts = { credentials: 'include' };

// ── Auth ──
export const checkAuth = () =>
  USE_LARAVEL
    ? fetch(`${BASE}/auth/check`, fetchOpts).then(r => r.ok)
    : fetch(`${BASE}/auth_check.php`, fetchOpts).then(r => r.ok);

export const loginUser = (data) =>
  fetch(`${BASE}/${USE_LARAVEL ? 'login' : 'login_process.php'}`, {
    method: 'POST',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    body: new URLSearchParams(data),
    credentials: 'include',
  }).then(handleRes);

export const registerUser = (data) =>
  fetch(`${BASE}/${USE_LARAVEL ? 'register' : 'register_process.php'}`, {
    method: 'POST',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    body: new URLSearchParams(data),
    credentials: 'include',
  }).then(handleRes);

// ── Dashboard ──
export const fetchDashboardStats = (year) => {
  const url = USE_LARAVEL
    ? `${BASE}/dashboard${year ? '?year='+year : ''}`
    : `${BASE}/api_dashboard.php${year ? '?year='+year : ''}`;
  return fetch(url, fetchOpts).then(handleRes);
};

// ── Cases ──
export const fetchCases = (f, s) => {
  const url = USE_LARAVEL
    ? `${BASE}/cases?filter=${encodeURIComponent(f||'All')}${s?'&search='+encodeURIComponent(s):''}`
    : `${BASE}/api_cases.php?filter=${encodeURIComponent(f||'All')}${s?'&search='+encodeURIComponent(s):''}`;
  return fetch(url, fetchOpts).then(handleRes);
};

export const addCase = (fd) => {
  const url = USE_LARAVEL ? `${BASE}/cases` : `${BASE}/add_case_handler.php`;
  return fetch(url, { method:'POST', body:fd, credentials:'include' }).then(handleRes);
};

export const updateCase = (fd) => {
  const id = fd.get('id');
  if (USE_LARAVEL) {
    const body = {};
    for (const [key, value] of fd.entries()) { body[key] = value; }
    return fetch(`${BASE}/cases/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'include',
    }).then(handleRes);
  }
  return fetch(`${BASE}/update_case.php`, { method:'POST', body:fd, credentials:'include' }).then(handleRes);
};

export const deleteCase = (id) => {
  if (USE_LARAVEL) {
    return fetch(`${BASE}/cases/${id}`, { method:'DELETE', credentials:'include' }).then(handleRes);
  }
  const f = new FormData(); f.append('id', id);
  return fetch(`${BASE}/delete_case.php`, { method:'POST', body:f, credentials:'include' }).then(handleRes);
};

export const lookupCase = (n) => {
  const url = USE_LARAVEL
    ? `${BASE}/cases/lookup?case_number=${encodeURIComponent(n)}`
    : `${BASE}/api_lookup_case.php?case_number=${encodeURIComponent(n)}`;
  return fetch(url, fetchOpts).then(handleRes);
};

export const fetchCaseDetails = (id) => {
  const url = USE_LARAVEL
    ? `${BASE}/cases/${id}`
    : `${BASE}/api_case_details.php?case_id=${id}`;
  return fetch(url, fetchOpts).then(handleRes);
};

// ── Schedules ──
export const fetchSchedules = () => {
  const url = USE_LARAVEL ? `${BASE}/schedules` : `${BASE}/api_schedules.php`;
  return fetch(url, fetchOpts).then(handleRes);
};

export const addSchedule = (fd) => {
  const url = USE_LARAVEL ? `${BASE}/schedules` : `${BASE}/add_schedule_handler.php`;
  return fetch(url, { method:'POST', body:fd, credentials:'include' }).then(handleRes);
};

export const updateSchedule = (fd) => {
  const id = fd.get('id');
  if (USE_LARAVEL) {
    fd.append('_method', 'PUT');
    return fetch(`${BASE}/schedules/${id}`, { method:'POST', body:fd, credentials:'include' }).then(handleRes);
  }
  return fetch(`${BASE}/update_schedule.php`, { method:'POST', body:fd, credentials:'include' }).then(handleRes);
};

export const deleteSchedule = (id) => {
  if (USE_LARAVEL) {
    return fetch(`${BASE}/schedules/${id}`, { method:'DELETE', credentials:'include' }).then(handleRes);
  }
  const f = new FormData(); f.append('id', id);
  return fetch(`${BASE}/delete_schedule.php`, { method:'POST', body:f, credentials:'include' }).then(handleRes);
};

// ── Documents ──
export const fetchCasesForDoc = () => {
  const url = USE_LARAVEL ? `${BASE}/documents/cases` : `${BASE}/api_cases.php`;
  return fetch(url, fetchOpts).then(handleRes);
};

export const fetchDocuments = (caseId, docType) => {
  let url = USE_LARAVEL ? `${BASE}/documents` : `${BASE}/api_documents.php`;
  const params = [];
  if (caseId) params.push(`case_id=${encodeURIComponent(caseId)}`);
  if (docType && docType !== 'All') params.push(`document_type=${encodeURIComponent(docType)}`);
  if (params.length) url += '?' + params.join('&');
  return fetch(url, fetchOpts).then(handleRes);
};

export const uploadDocument = (fd) => {
  const url = USE_LARAVEL ? `${BASE}/documents` : `${BASE}/upload_document.php`;
  return fetch(url, { method:'POST', body:fd, credentials:'include' }).then(handleRes);
};

export const updateDocument = (fd) => {
  const id = fd.get('id');
  if (USE_LARAVEL) {
    fd.append('_method', 'PUT');
    return fetch(`${BASE}/documents/${id}`, { method:'POST', body:fd, credentials:'include' }).then(handleRes);
  }
  return fetch(`${BASE}/update_document.php`, { method:'POST', body:fd, credentials:'include' }).then(handleRes);
};

export const deleteDocument = (id) => {
  if (USE_LARAVEL) {
    return fetch(`${BASE}/documents/${id}`, { method:'DELETE', credentials:'include' }).then(handleRes);
  }
  return fetch(`${BASE}/api_delete_document.php`, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id}), credentials:'include'
  }).then(handleRes);
};

// ── Reports ──
export const fetchReports = (s, e, t) => {
  const url = USE_LARAVEL
    ? `${BASE}/reports?start_date=${encodeURIComponent(s||'')}&end_date=${encodeURIComponent(e||'')}&type=${encodeURIComponent(t||'hearing_schedule')}`
    : `${BASE}/api_reports.php?start_date=${encodeURIComponent(s||'')}&end_date=${encodeURIComponent(e||'')}&type=${encodeURIComponent(t||'hearing_schedule')}`;
  return fetch(url, fetchOpts).then(handleRes);
};

// ── User / Settings ──
export const fetchUserProfile = () => {
  const url = USE_LARAVEL ? `${BASE}/user` : `${BASE}/api_user.php`;
  return fetch(url, fetchOpts).then(handleRes);
};

export const updateProfile = (fd) => {
  const url = USE_LARAVEL ? `${BASE}/user/update` : `${BASE}/process_settings.php`;
  return fetch(url, { method:'POST', body:fd, credentials:'include' }).then(handleRes);
};