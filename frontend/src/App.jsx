import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Outlet, useNavigate, useLocation } from 'react-router-dom';
import Layout from './Layout';
import Login from './Login';
import Signup from './Signup';
import Dashboard from './Dashboard';
import CaseRecords from './CaseRecords';
import Documents from './Documents';
import HearingSchedule from './HearingSchedule';
import Reports from './Reports';
import Settings from './Settings';

const BASE = 'http://localhost:8000/api';

// Simple auth check — tries to fetch user profile, returns true/false
async function tryAuth() {
  try {
    const res = await fetch(`${BASE}/user`, { credentials: 'include' });
    if (!res.ok) return false;
    const d = await res.json();
    return !!(d?.success && d?.user);
  } catch {
    return false;
  }
}

// Handles ?google_login=1 redirect from PHP callback
function GoogleCallback() {
  const navigate = useNavigate();
  useEffect(() => {
    tryAuth().then(ok => {
      navigate(ok ? '/dashboard' : '/login?error=google_auth_failed', { replace: true });
    });
  }, []);
  return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh' }}>
      <i className="fas fa-spinner fa-spin" style={{ fontSize:'3rem', color:'#2e7d32' }}></i>
    </div>
  );
}

function PrivateRoute() {
  const [ok, setOk] = useState(null);

  useEffect(() => {
    // 3 second timeout — if Laravel doesn't respond, go to login
    const timer = setTimeout(() => setOk(false), 3000);
    tryAuth().then(result => {
      clearTimeout(timer);
      setOk(result);
    });
    return () => clearTimeout(timer);
  }, []);

  if (ok === null) {
    return (
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh' }}>
        <div style={{ textAlign:'center' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize:'3rem', color:'#2e7d32' }}></i>
          <p style={{ color:'#666', marginTop:'1rem', fontSize:'0.9rem' }}>Loading...</p>
        </div>
      </div>
    );
  }
  if (!ok) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"  element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route element={<PrivateRoute />}>
        <Route element={<Layout />}>
          <Route index                element={<Dashboard />} />
          <Route path="/dashboard"    element={<Dashboard />} />
          <Route path="/cases"        element={<CaseRecords />} />
          <Route path="/cases/:id"    element={<CaseRecords />} />
          <Route path="/documents"    element={<Documents />} />
          <Route path="/schedule"     element={<HearingSchedule />} />
          <Route path="/reports"      element={<Reports />} />
          <Route path="/settings"     element={<Settings />} />
        </Route>
      </Route>
      <Route path="*" element={<GoogleRedirectHandler />} />
    </Routes>
  );
}

function GoogleRedirectHandler() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  if (params.get('google_login') === '1') return <GoogleCallback />;
  return <Navigate to="/" replace />;
}//gggyfyuffhghgfgf