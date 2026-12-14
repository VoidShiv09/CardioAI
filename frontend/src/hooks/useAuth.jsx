import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  onAuthStateChanged,
  signOut,
  signInWithPopup,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../config/firebase';
import { syncFirebaseSession } from '../services/api';

const AuthContext = createContext(null);

function formatFirebaseUser(fbUser) {
  if (!fbUser) return null;
  return {
    uid: fbUser.uid,
    email: fbUser.email || null,
    name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
    photoURL: fbUser.photoURL || null,
    emailVerified: fbUser.emailVerified,
    providerId: fbUser.providerData?.[0]?.providerId || 'google.com',
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('cardioai_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const idToken = await fbUser.getIdToken();
          localStorage.setItem('cardioai_token', idToken);
          setToken(idToken);
          setUser(formatFirebaseUser(fbUser));

          // Sync safe profile metadata with backend (non-blocking)
          syncFirebaseSession().catch(() => {});
        } catch {
          localStorage.removeItem('cardioai_token');
          setToken(null);
          setUser(null);
        }
      } else {
        localStorage.removeItem('cardioai_token');
        setToken(null);
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = useCallback(async () => {
    if (auth) {
      await signOut(auth);
    }
    localStorage.removeItem('cardioai_token');
    setToken(null);
    setUser(null);
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) throw new Error('Firebase is not configured.');
    const result = await signInWithPopup(auth, googleProvider);
    const idToken = await result.user.getIdToken();
    localStorage.setItem('cardioai_token', idToken);
    setToken(idToken);
    setUser(formatFirebaseUser(result.user));
    return result.user;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isFirebaseConfigured,
        logout,
        loginWithGoogle,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
