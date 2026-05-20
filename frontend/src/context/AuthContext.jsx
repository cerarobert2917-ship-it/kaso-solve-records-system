import React, { createContext, useState, useEffect, useContext } from 'react';
import { checkAuth, fetchUserProfile } from '../api';

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [user, setUser] = useState(null);

  const loadUser = () =>
    fetchUserProfile()
      .then(d => { if (d?.success && d.user) setUser({ ...d.user, _t: Date.now() }); })
      .catch(() => {});

  useEffect(() => {
    // Check if redirected from Google OAuth
    const params = new URLSearchParams(window.location.search);
    const isGoogleLogin = params.get('google_login') === '1';
    
    if (isGoogleLogin) {
      // Remove the query param from URL without reload
      const url = new URL(window.location.href);
      url.searchParams.delete('google_login');
      window.history.replaceState({}, '', url.toString());
    }

    // Always try to load user profile — session may still be valid
    fetchUserProfile()
      .then(d => {
        if (d?.success && d.user) {
          setUser({ ...d.user, _t: Date.now() });
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      })
      .catch(() => setIsAuthenticated(false));
  }, []);

  const login = () => { setIsAuthenticated(true); loadUser(); };
  const logout = () => { setIsAuthenticated(false); setUser(null); };
  const refreshUser = () => loadUser(); // call this after profile picture update

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;