import React, { useState } from 'react';
import { registerUser } from './api';
import { useNavigate, Link } from 'react-router-dom';

export default function Signup() {
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const form = e.target;
    const username        = form.username.value.trim();
    const email           = form.email.value.trim();
    const password        = form.password.value;
    const confirmPassword = form.confirm_password.value;

    if (!username || !email || !password || !confirmPassword) {
      setError('Please fill in all fields.'); return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.'); return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.'); return;
    }

    setLoading(true);
    try {
      const data = await registerUser({ username, email, password, confirm_password: confirmPassword });
      if (data.success) {
        navigate('/', { replace: true });
      } else {
        const errors = {
          empty_fields:        'Please fill in all fields.',
          password_mismatch:   'Passwords do not match.',
          user_exists:         'Username or email already exists.',
          registration_failed: 'Registration failed. Please try again.',
        };
        setError(errors[data.error] || 'Registration failed. Please try again.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inp = {
    width: '100%', padding: '0.75rem 1rem',
    border: '1.5px solid #e0e0e0', borderRadius: 8,
    fontSize: '0.97rem', boxSizing: 'border-box',
    outline: 'none', transition: 'border-color 0.2s',
  };

  return (
    <div style={{ display:'flex', height:'100vh', width:'100%', fontFamily:'Inter,Segoe UI,sans-serif' }}>

      {/* ── Left Panel ── */}
      <div style={{
        flex: 1, position: 'relative',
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
            margin:'0 0 0.6rem', lineHeight:1.2,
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
          <h2 style={{ margin:'0 0 0.35rem', fontSize:'1.75rem', fontWeight:800, color:'#111' }}>
            Create an Account
          </h2>
          <p style={{ margin:'0 0 1.6rem', color:'#666', fontSize:'0.95rem' }}>
            Register to access the records system.
          </p>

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
                type="text" name="username" placeholder="Choose an admin name"
                autoFocus required style={inp}
                onFocus={e=>e.target.style.borderColor='#2e7d32'}
                onBlur={e=>e.target.style.borderColor='#e0e0e0'}
              />
            </div>

            {/* Email */}
            <div style={{ marginBottom:'1.1rem' }}>
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem', color:'#222' }}>
                Email Address
              </label>
              <input
                type="email" name="email" placeholder="Enter your email"
                required style={inp}
                onFocus={e=>e.target.style.borderColor='#2e7d32'}
                onBlur={e=>e.target.style.borderColor='#e0e0e0'}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom:'1.1rem' }}>
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem', color:'#222' }}>
                Password
              </label>
              <input
                type="password" name="password" placeholder="Create a password"
                required style={inp}
                onFocus={e=>e.target.style.borderColor='#2e7d32'}
                onBlur={e=>e.target.style.borderColor='#e0e0e0'}
              />
            </div>

            {/* Confirm Password */}
            <div style={{ marginBottom:'1.5rem' }}>
              <label style={{ display:'block', marginBottom:'0.4rem', fontWeight:600, fontSize:'0.9rem', color:'#222' }}>
                Confirm Password
              </label>
              <input
                type="password" name="confirm_password" placeholder="Confirm your password"
                required style={inp}
                onFocus={e=>e.target.style.borderColor='#2e7d32'}
                onBlur={e=>e.target.style.borderColor='#e0e0e0'}
              />
            </div>

            {/* Sign Up button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width:'100%', padding:'0.9rem',
                background: loading ? '#81c784' : '#2e7d32',
                color:'#fff', border:'none', borderRadius:8,
                fontSize:'1rem', fontWeight:700,
                cursor: loading ? 'not-allowed' : 'pointer',
                transition:'background 0.2s',
                letterSpacing:'0.03em',
              }}
              onMouseEnter={e=>{ if(!loading) e.currentTarget.style.background='#1b5e20'; }}
              onMouseLeave={e=>{ if(!loading) e.currentTarget.style.background='#2e7d32'; }}
            >
              {loading ? 'Creating Account…' : 'Sign Up'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:'1.3rem', fontSize:'0.9rem', color:'#666' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color:'#2e7d32', fontWeight:700, textDecoration:'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}