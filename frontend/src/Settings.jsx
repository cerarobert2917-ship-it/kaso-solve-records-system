import React, { useState, useRef, useContext, useEffect } from 'react';
import { fetchUserProfile, updateProfile } from './api';
import AuthContext from './context/AuthContext';

const getInit = n => n ? n.split(' ').map(w=>w[0]).join('').substring(0,2).toUpperCase() : 'U';

export default function Settings() {
  const { refreshUser } = useContext(AuthContext);
  const [user, setUser]       = useState({});
  const [sys, setSys]         = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg]         = useState({ t:'', txt:'' });
  const [showPwd, setShowPwd] = useState(false);
  const [preview, setPreview] = useState(null);
  const [dark, setDark]       = useState(() => localStorage.getItem('darkMode') === 'true');
  const [picKey, setPicKey] = useState(0);
  const fileRef             = useRef();

  // Sync dark mode to body and localStorage whenever toggled here
  useEffect(() => {
    document.body.classList.toggle('dark-mode', dark);
    localStorage.setItem('darkMode', dark);
  }, [dark]);

  const load = async () => {
    try {
      const d = await fetchUserProfile();
      if (d?.success && d.user) { setUser(d.user); setSys(d.user.barangay_name||''); }
    } catch(e) { console.error(e); }
  };
  React.useEffect(() => { load(); }, []);

  const showMsg = (txt, t) => { setMsg({txt,t}); setTimeout(()=>setMsg({txt:'',t:''}),4000); };

  // When user picks a file, show local preview immediately
  const handleFileChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  // Clicking on the circle triggers file input
  const handleAvatarClick = () => fileRef.current?.click();

  // Build current avatar URL from server via the profile-picture API endpoint
  const serverPic = user.profile_picture_url
    ? `http://localhost:8000/api/profile-picture?path=${encodeURIComponent(user.profile_picture_url)}&t=${picKey}`
    : null;
  const avatarSrc = preview || serverPic;

  const hProf = async e => {
    e.preventDefault(); setLoading(true);
    const fd = new FormData(e.target);
    // Manually append the file from fileRef in case FormData(form) missed it
    const fileInput = fileRef.current;
    if (fileInput && fileInput.files && fileInput.files[0]) {
      fd.set('profile_picture', fileInput.files[0]);
    }
    fd.append('update_type', 'profile');
    try {
      const d = await updateProfile(fd);
      if (d?.success) {
        showMsg(d.message || 'Profile saved!', 'ok');
        setPreview(null);
        setPicKey(k => k + 1);
        await load();
        refreshUser();
      } else {
        showMsg(d?.error || 'Failed to save.', 'err');
      }
    } catch { showMsg('Network error.', 'err'); }
    setLoading(false);
  };

  const hSys = async e => {
    e.preventDefault(); setLoading(true);
    const fd = new FormData(e.target);
    fd.append('update_type', 'system');
    try {
      const d = await updateProfile(fd);
      if (d?.success) showMsg(d.message || 'Settings saved!', 'ok');
      else showMsg(d?.error || 'Failed to save.', 'err');
    } catch { showMsg('Network error.', 'err'); }
    setLoading(false);
  };

  const inp = { width:'100%', padding:'0.7rem 1rem', border:'1px solid #e0e0e0', borderRadius:8, fontSize:'0.95rem', boxSizing:'border-box' };

  return (
    <div>
      {msg.txt && (
        <div style={{ padding:'0.8rem 1rem', borderRadius:8, marginBottom:'1rem', background: msg.t==='ok'?'#d4edda':'#f8d7da', color: msg.t==='ok'?'#155724':'#721c24', border:`1px solid ${msg.t==='ok'?'#c3e6cb':'#f5c6cb'}` }}>
          <i className={`fas ${msg.t==='ok'?'fa-check-circle':'fa-exclamation-circle'}`} style={{marginRight:'0.5rem'}}></i>
          {msg.txt}
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))', gap:'2rem', marginTop:'1rem' }}>

        {/* ── Profile Settings ── */}
        <div className="table-container">
          <h2 style={{ marginBottom:'1.5rem', color:'#333' }}>Profile Settings</h2>
          <form onSubmit={hProf} encType="multipart/form-data">

            {/* Clickable avatar circle */}
            <div style={{ textAlign:'center', marginBottom:'1.5rem' }}>
              <div
                onClick={handleAvatarClick}
                title="Click to change profile picture"
                style={{
                  width:110, height:110, borderRadius:'50%',
                  margin:'0 auto', cursor:'pointer', position:'relative',
                  background:'linear-gradient(135deg,#2e7d32,#1b5e20)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'2.4rem', color:'#fff', fontWeight:'bold',
                  overflow:'hidden', border:'3px solid #4caf50',
                  boxShadow:'0 4px 12px rgba(0,0,0,0.2)', transition:'opacity 0.2s',
                }}
                onMouseEnter={e=>e.currentTarget.style.opacity='0.85'}
                onMouseLeave={e=>e.currentTarget.style.opacity='1'}
              >
                {avatarSrc
                  ? <img src={avatarSrc} alt="Profile"
                      style={{ width:'100%', height:'100%', objectFit:'cover' }}
                      onError={e=>{ e.target.style.display='none'; if(e.target.nextElementSibling) e.target.nextElementSibling.style.display='flex'; }}
                    />
                  : null
                }
                {!avatarSrc && getInit(user.name)}
                <span style={{display:'none', position:'absolute', inset:0, alignItems:'center', justifyContent:'center', fontSize:'2.4rem', color:'#fff', fontWeight:'bold'}}>{getInit(user.name)}</span>
                {/* Camera overlay on hover */}
                <div style={{
                  position:'absolute', inset:0, borderRadius:'50%',
                  background:'rgba(0,0,0,0.35)',
                  display:'flex', flexDirection:'column',
                  alignItems:'center', justifyContent:'center',
                  opacity:0, transition:'opacity 0.2s',
                }}
                  onMouseEnter={e=>e.currentTarget.style.opacity='1'}
                  onMouseLeave={e=>e.currentTarget.style.opacity='0'}
                >
                  <i className="fas fa-camera" style={{ fontSize:'1.5rem', color:'#fff' }}></i>
                  <span style={{ fontSize:'0.65rem', color:'#fff', marginTop:'0.2rem' }}>Change Photo</span>
                </div>
              </div>
              <p style={{ fontSize:'0.75rem', color:'#999', marginTop:'0.5rem' }}>
                Click circle to change photo
              </p>
            </div>

            {/* Hidden file input — triggered by clicking the circle */}
            <input
              type="file" name="profile_picture" ref={fileRef}
              accept="image/*" style={{ display:'none' }}
              onChange={handleFileChange}
            />

            <div className="form-group">
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem' }}>Full Name</label>
              <input name="name" defaultValue={user.name||''} style={inp} />
            </div>
            <div className="form-group">
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem' }}>Email</label>
              <input type="email" name="email" defaultValue={user.email||''} style={inp} />
            </div>
            <div className="form-group">
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem' }}>Current Password <span style={{color:'#999',fontWeight:400}}>(required to change password)</span></label>
              <div style={{ position:'relative' }}>
                <input type={showPwd?'text':'password'} name="current_password" style={inp} />
                <i className={`fas ${showPwd?'fa-eye-slash':'fa-eye'}`}
                  onClick={()=>setShowPwd(p=>!p)}
                  style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', cursor:'pointer', color:'#999' }}
                ></i>
              </div>
            </div>
            <div className="form-group">
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem' }}>New Password</label>
              <input type="password" name="new_password" style={inp} />
            </div>
            <div className="form-group" style={{ marginBottom:'1.5rem' }}>
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem' }}>Confirm New Password</label>
              <input type="password" name="confirm_password" style={inp} />
            </div>

            <button type="submit" className="btn-save" disabled={loading}>
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Saving...</> : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* ── System Settings ── */}
        <div className="table-container">
          <h2 style={{ marginBottom:'1.5rem', color:'#333' }}>System Settings</h2>
          <form onSubmit={hSys}>
            <div className="form-group">
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem' }}>Barangay Name</label>
              <input name="barangay_name" value={sys} onChange={e=>setSys(e.target.value)} style={inp} />
            </div>
            <div className="form-group">
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem' }}>Contact Number</label>
              <input type="tel" name="contact_number" defaultValue={user.contact_number||''} style={inp} />
            </div>
            <div className="form-group" style={{ marginBottom:'1.5rem' }}>
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem' }}>System Email</label>
              <input type="email" name="system_email" defaultValue={user.system_email||''} style={inp} />
            </div>

            {/* Dark Mode toggle — not a form field, handled separately */}
            <div style={{ marginBottom:'1.5rem', padding:'0.9rem 1rem', background:'#f9f9f9', borderRadius:10, border:'1px solid #e8e8e8', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div>
                <div style={{ fontWeight:600, fontSize:'0.9rem', color:'#333' }}>
                  <i className={`fas ${dark ? 'fa-moon' : 'fa-sun'}`} style={{ marginRight:'0.5rem', color: dark ? '#7c4dff' : '#f9a825' }}></i>
                  Dark Mode
                </div>
                <div style={{ fontSize:'0.78rem', color:'#999', marginTop:'0.2rem' }}>
                  {dark ? 'Dark theme is on' : 'Light theme is on'}
                </div>
              </div>
              <button type="button" onClick={() => setDark(d => !d)}
                title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                style={{ background: dark ? '#4caf50' : '#e0e0e0', border:'none', borderRadius:20, cursor:'pointer', width:52, height:28, position:'relative', transition:'background 0.3s', flexShrink:0 }}>
                <span style={{ position:'absolute', top:4, left: dark ? 28 : 4, width:20, height:20, borderRadius:'50%', background:'#fff', transition:'left 0.3s', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.65rem', boxShadow:'0 1px 4px rgba(0,0,0,0.2)' }}>
                  {dark ? '🌙' : '☀️'}
                </span>
              </button>
            </div>
            <button type="submit" className="btn-save" disabled={loading}>
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Saving...</> : 'Save System Settings'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}