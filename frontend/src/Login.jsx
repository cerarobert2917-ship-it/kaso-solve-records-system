import React, { useState } from 'react';
import { loginUser } from './api';
import { Link } from 'react-router-dom';

export default function Login() {
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const username = e.target.username.value.trim();
    const password = e.target.password.value;
    if (!username || !password) { setError('Please fill in all fields.'); return; }

    setLoading(true);
    try {
  const data = await loginUser({ username, password });
  if (data && data.success) {
    window.location.replace('/kaso-solve/frontend/');
  } else {
    setError(data?.error === 'empty_fields' ? 'Please fill in all fields.' : 'Invalid admin name or password.');
  }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display:'flex', height:'100vh', width:'100%', fontFamily:'Inter,Segoe UI,sans-serif' }}>

      {/* ── Left Panel ── */}
      <div style={{
        flex: 1,
        position: 'relative',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden',
      }}>
        {/* Background image */}
        <img
          src="/kaso-solve/frontend/bg.jpg"
          alt=""
          style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', zIndex:0 }}
        />
        {/* Dark green overlay */}
        <div style={{
          position:'absolute', inset:0,
          background:'rgba(27,94,32,0.72)',
          zIndex:1,
        }}/>
        {/* Content */}
        <div style={{ position:'relative', zIndex:2, textAlign:'center', padding:'2.5rem', color:'#fff' }}>
          {/* Logo box */}
          <div style={{
            background:'#fff',
            borderRadius:12,
            padding:'1.2rem 1.8rem',
            display:'inline-flex', alignItems:'center', justifyContent:'center',
            marginBottom:'2rem',
            boxShadow:'0 8px 30px rgba(0,0,0,0.25)',
          }}>
            <img
              src="/kaso-solve/frontend/logo.png"
              alt="Kaso-Solve Logo"
              style={{ height:80, width:'auto', display:'block' }}
            />
          </div>

          <h1 style={{
            fontSize:'2.4rem', fontWeight:800,
            textShadow:'0 2px 8px rgba(0,0,0,0.4)',
            margin:'0 0 0.6rem',
            lineHeight:1.2,
          }}>
            Kaso - Solve Records<br/>System
          </h1>
          <p style={{ fontSize:'1.05rem', opacity:0.88, margin:0, letterSpacing:'0.02em' }}>
            Digital case management and tracking
          </p>
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div style={{
        flex:1, display:'flex', alignItems:'center', justifyContent:'center',
        background:'#f0f2f5', padding:'2rem',
      }}>
        <div style={{
          background:'#fff', padding:'2.8rem 2.5rem',
          borderRadius:16,
          boxShadow:'0 8px 32px rgba(0,0,0,0.08)',
          width:'100%', maxWidth:'420px',
        }}>
          <h2 style={{ margin:'0 0 0.35rem', fontSize:'1.75rem', fontWeight:800, color:'#111' }}>Welcome Back</h2>
          <p style={{ margin:'0 0 1.8rem', color:'#666', fontSize:'0.95rem' }}>Please enter your details to sign in.</p>

          {error && (
            <div style={{
              background:'#ffebee', color:'#c62828',
              padding:'0.75rem 1rem', borderRadius:8,
              marginBottom:'1rem', fontSize:'0.88rem',
              border:'1px solid #ffcdd2',
              display:'flex', alignItems:'center', gap:'0.5rem',
            }}>
              <i className="fas fa-exclamation-circle"/>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Admin Name */}
            <div style={{ marginBottom:'1.1rem' }}>
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem', color:'#222' }}>
                Admin Name
              </label>
              <input
                type="text" name="username" placeholder="Enter admin name"
                autoFocus required
                style={{
                  width:'100%', padding:'0.75rem 1rem',
                  border:'1.5px solid #e0e0e0', borderRadius:8,
                  fontSize:'0.97rem', boxSizing:'border-box',
                  outline:'none', transition:'border-color 0.2s',
                }}
                onFocus={e=>e.target.style.borderColor='#2e7d32'}
                onBlur={e=>e.target.style.borderColor='#e0e0e0'}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom:'1rem' }}>
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem', color:'#222' }}>
                Password
              </label>
              <input
                type="password" name="password" placeholder="Enter your password"
                required
                style={{
                  width:'100%', padding:'0.75rem 1rem',
                  border:'1.5px solid #e0e0e0', borderRadius:8,
                  fontSize:'0.97rem', boxSizing:'border-box',
                  outline:'none', transition:'border-color 0.2s',
                }}
                onFocus={e=>e.target.style.borderColor='#2e7d32'}
                onBlur={e=>e.target.style.borderColor='#e0e0e0'}
              />
            </div>

            {/* Remember me + Forgot */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.4rem' }}>
              <label style={{ display:'flex', alignItems:'center', gap:'0.45rem', fontSize:'0.9rem', color:'#444', cursor:'pointer' }}>
                <input
                  type="checkbox" checked={rememberMe}
                  onChange={e=>setRememberMe(e.target.checked)}
                  style={{ width:15, height:15, accentColor:'#2e7d32', cursor:'pointer' }}
                />
                Remember me
              </label>
              <a href="#" style={{ fontSize:'0.9rem', color:'#2e7d32', fontWeight:600, textDecoration:'none' }}>
                Forgot Password?
              </a>
            </div>

            {/* Sign In button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width:'100%', padding:'0.9rem',
                background: loading ? '#81c784' : '#2e7d32',
                color:'#fff', border:'none', borderRadius:8,
                fontSize:'1rem', fontWeight:700, cursor: loading ? 'not-allowed' : 'pointer',
                transition:'background 0.2s, transform 0.1s',
                letterSpacing:'0.03em',
              }}
              onMouseEnter={e=>{ if(!loading) e.currentTarget.style.background='#1b5e20'; }}
              onMouseLeave={e=>{ if(!loading) e.currentTarget.style.background='#2e7d32'; }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', margin:'1.2rem 0' }}>
            <div style={{ flex:1, height:'1px', background:'#e0e0e0' }}/>
            <span style={{ fontSize:'0.82rem', color:'#aaa' }}>or</span>
            <div style={{ flex:1, height:'1px', background:'#e0e0e0' }}/>
          </div>

          {/* Google Sign In */}
          <a
            href="/kaso-solve/backend/google_auth.php"
            style={{
              display:'flex', alignItems:'center', justifyContent:'center', gap:'0.6rem',
              width:'100%', padding:'0.75rem',
              border:'1.5px solid #e0e0e0', borderRadius:8,
              background:'#fff', color:'#333',
              fontSize:'0.97rem', fontWeight:600,
              textDecoration:'none', boxSizing:'border-box',
              transition:'border-color 0.2s, background 0.2s',
            }}
            onMouseEnter={e=>{ e.currentTarget.style.borderColor='#bbb'; e.currentTarget.style.background='#fafafa'; }}
            onMouseLeave={e=>{ e.currentTarget.style.borderColor='#e0e0e0'; e.currentTarget.style.background='#fff'; }}
          >
            {/* Google "G" icon */}
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              <path fill="none" d="M0 0h48v48H0z"/>
            </svg>
            Sign in with Google
          </a>

          <p style={{ textAlign:'center', marginTop:'1.3rem', fontSize:'0.9rem', color:'#666' }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color:'#2e7d32', fontWeight:700, textDecoration:'none' }}>Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}