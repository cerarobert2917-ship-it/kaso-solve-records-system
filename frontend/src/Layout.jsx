import React, { useContext, useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import AuthContext from './context/AuthContext';

export default function Layout() {
  const { logout, user } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const [dark, setDark]           = useState(() => localStorage.getItem('darkMode') === 'true');
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', dark);
    localStorage.setItem('darkMode', dark);
  }, [dark]);

  const navs = [
    { path: '/',          label: 'Dashboard',        icon: 'fa-chart-line'   },
    { path: '/cases',     label: 'Case Records',     icon: 'fa-folder-open'  },
    { path: '/schedule',  label: 'Hearing Schedule', icon: 'fa-calendar-alt' },
    { path: '/documents', label: 'Documents',        icon: 'fa-file-alt'     },
    { path: '/reports',   label: 'Reports',          icon: 'fa-chart-pie'    },
    { path: '/settings',  label: 'Settings',         icon: 'fa-cog'          },
  ];

  const currentNav = navs.find(n =>
    n.path === '/'
      ? location.pathname === '/' || location.pathname === '/dashboard'
      : location.pathname.startsWith(n.path)
  );
  const pageTitle = currentNav?.label || 'Dashboard';

  const picUrl = user?.profile_picture_url
    ? `http://localhost:8000/api/profile-picture?path=${encodeURIComponent(user.profile_picture_url)}&t=${user._t || 0}`
    : null;
  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()
    : '?';

  const confirmLogout = async () => {
    logout();
    await fetch('/kaso-solve/backend/logout.php');
    navigate('/login', { replace: true });
  };

  return (
    <div className="dash-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">K</div>
          <h2>Kaso-Solve<br />Record System</h2>
        </div>
        <ul className="nav-links">
          {navs.map(n => (
            <li key={n.path}>
              <Link to={n.path} style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.7rem 1.2rem', color:'rgba(255,255,255,0.85)', textDecoration:'none', fontWeight:500 }}>
                <i className={`fas ${n.icon}`} style={{ width:18 }}></i>
                <span>{n.label}</span>
              </Link>
            </li>
          ))}
          <li className="logout" onClick={() => setShowLogout(true)}>
            <a href="javascript:void(0)" style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.7rem 1.2rem', color:'rgba(255,255,255,0.85)', textDecoration:'none', fontWeight:500 }}>
              <i className="fas fa-sign-out-alt" style={{ width:18 }}></i>
              <span>Logout</span>
            </a>
          </li>
        </ul>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <h1>{pageTitle}</h1>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
            {/* Avatar — click to go to Profile Settings */}
            <div
              className="avatar"
              onClick={() => navigate('/settings')}
              title="Profile Settings"
              style={{ overflow:'hidden', padding:0, cursor:'pointer', transition:'box-shadow 0.2s, transform 0.15s' }}
              onMouseEnter={e=>{ e.currentTarget.style.boxShadow='0 0 0 3px rgba(76,175,80,0.5)'; e.currentTarget.style.transform='scale(1.07)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.boxShadow='none'; e.currentTarget.style.transform='scale(1)'; }}
            >
              {picUrl
                ? <>
                    <img src={picUrl} alt="Profile" style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%' }} onError={e=>{ e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }} />
                    <span style={{ fontSize:'0.9rem', display:'none', width:'100%', height:'100%', alignItems:'center', justifyContent:'center' }}>{initials}</span>
                  </>
                : <span style={{ fontSize:'0.9rem' }}>{initials}</span>
              }
            </div>
          </div>
        </header>

        <div style={{ marginTop:'1rem' }}><Outlet /></div>
      </main>

      {/* ── Custom Logout Confirmation Modal ── */}
      {showLogout && (
        <div style={{
          position:'fixed', inset:0, background:'rgba(0,0,0,0.5)',
          zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          <div style={{
            background: dark ? '#1e1e1e' : '#fff',
            borderRadius:16, padding:'2rem', width:'100%', maxWidth:380,
            boxShadow:'0 20px 60px rgba(0,0,0,0.3)',
            textAlign:'center', animation:'fadeIn 0.2s ease',
          }}>
            {/* Icon */}
            <div style={{
              width:70, height:70, borderRadius:'50%',
              background:'#fff3e0', margin:'0 auto 1rem',
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <i className="fas fa-sign-out-alt" style={{ fontSize:'1.8rem', color:'#f57c00' }}></i>
            </div>

            <h2 style={{ color: dark?'#e0e0e0':'#333', fontSize:'1.3rem', marginBottom:'0.5rem' }}>
              Confirm Logout
            </h2>
            <p style={{ color: dark?'#aaa':'#666', fontSize:'0.95rem', marginBottom:'1.8rem' }}>
              Are you sure you want to logout?<br />
              <span style={{ fontSize:'0.85rem', color: dark?'#888':'#999' }}>You will be redirected to the login page.</span>
            </p>

            <div style={{ display:'flex', gap:'1rem' }}>
              <button
                onClick={() => setShowLogout(false)}
                style={{
                  flex:1, padding:'0.8rem', border:'2px solid #e0e0e0',
                  borderRadius:10, background: dark?'#2a2a2a':'#f5f5f5',
                  color: dark?'#ccc':'#555', fontSize:'0.95rem',
                  fontWeight:600, cursor:'pointer', transition:'all 0.2s',
                }}
                onMouseEnter={e=>e.currentTarget.style.borderColor='#bbb'}
                onMouseLeave={e=>e.currentTarget.style.borderColor='#e0e0e0'}
              >
                <i className="fas fa-times" style={{ marginRight:'0.4rem' }}></i>
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                style={{
                  flex:1, padding:'0.8rem', border:'none',
                  borderRadius:10, background:'linear-gradient(135deg,#e53935,#c62828)',
                  color:'#fff', fontSize:'0.95rem',
                  fontWeight:600, cursor:'pointer', transition:'all 0.2s',
                  boxShadow:'0 4px 12px rgba(229,57,53,0.4)',
                }}
                onMouseEnter={e=>e.currentTarget.style.transform='translateY(-1px)'}
                onMouseLeave={e=>e.currentTarget.style.transform='translateY(0)'}
              >
                <i className="fas fa-sign-out-alt" style={{ marginRight:'0.4rem' }}></i>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}