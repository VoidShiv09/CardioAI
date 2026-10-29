import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMe, sendOtp as apiSendOtp, verifyOtp as apiVerifyOtp } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('cardioai_token'));
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('cardioai_token');
    setToken(null);
    setUser(null);
  }, []);

  const setAuth = useCallback((newToken, userData) => {
    localStorage.setItem('cardioai_token', newToken);
    setToken(newToken);
    setUser(userData);
  }, []);

  const sendPhoneOtp = useCallback(async (phone) => {
    const res = await apiSendOtp(phone);
    return res.data;
  }, []);

  const verifyPhoneOtp = useCallback(async (phone, otp) => {
    const res = await apiVerifyOtp(phone, otp);
    const { access_token, phone: userPhone, name } = res.data;
    setAuth(access_token, { phone: userPhone, name });
    return res.data;
  }, [setAuth]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    getMe()
      .then(res => setUser(res.data))
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, [token, logout]);

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      setAuth,
      logout,
      sendPhoneOtp,
      verifyPhoneOtp,
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
