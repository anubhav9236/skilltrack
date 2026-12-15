import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { ID } from 'appwrite';
import { account, isAppwriteConfigured } from '../lib/appwrite';
import { UserProfile, UserRole } from '../types/database';
import { DEMO_ADMIN_USER, DEMO_USER } from '../services/mockData';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isDemoMode: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  enterDemoMode: () => void;
  enterDemoAdminMode: () => void;
  updateUserName: (name: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function resolveAppwriteRole(currentUser: any): UserRole {
  if (Array.isArray(currentUser?.labels) && currentUser.labels.includes('admin')) {
    return 'admin';
  }
  if (currentUser?.prefs?.role === 'admin') {
    return 'admin';
  }
  return 'student';
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const authEpochRef = useRef<number>(0);

  useEffect(() => {
    const epoch = ++authEpochRef.current;

    async function checkCurrentSession() {
      setLoading(true);
      setError(null);

      const storedDemo = localStorage.getItem('skilltrack_demo_mode');
      const storedDemoRole = localStorage.getItem('skilltrack_demo_role');
      if (storedDemo === 'true') {
        if (authEpochRef.current !== epoch) return;
        const allowDemoAdmin = !isAppwriteConfigured() && storedDemoRole === 'admin';
        setUser(allowDemoAdmin ? DEMO_ADMIN_USER : DEMO_USER);
        setIsDemoMode(true);
        setLoading(false);
        return;
      }

      if (!isAppwriteConfigured()) {
        if (authEpochRef.current !== epoch) return;
        setUser(DEMO_USER);
        setIsDemoMode(true);
        setLoading(false);
        return;
      }

      try {
        const currentUser: any = await account.get();
        if (authEpochRef.current !== epoch) return;
        setUser({
          $id: currentUser.$id,
          name: currentUser.name,
          email: currentUser.email,
          emailVerification: currentUser.emailVerification,
          role: resolveAppwriteRole(currentUser),
        });
        setIsDemoMode(false);
      } catch {
        if (authEpochRef.current !== epoch) return;
        setUser(null);
      } finally {
        if (authEpochRef.current === epoch) {
          setLoading(false);
        }
      }
    }

    checkCurrentSession();
  }, []);

  const login = async (email: string, password: string) => {
    authEpochRef.current++;
    setLoading(true);
    setError(null);

    if (!isAppwriteConfigured()) {
      setUser({
        $id: 'user-' + Math.random().toString(36).substring(2, 9),
        name: email.split('@')[0],
        email,
        role: 'student',
      });
      setIsDemoMode(true);
      localStorage.setItem('skilltrack_demo_mode', 'true');
      localStorage.setItem('skilltrack_demo_role', 'student');
      setLoading(false);
      return;
    }

    try {
      try {
        await account.deleteSession('current');
      } catch {
        // ignore if none exists
      }

      await account.createEmailPasswordSession(email, password);
      const currentUser: any = await account.get();
      setUser({
        $id: currentUser.$id,
        name: currentUser.name,
        email: currentUser.email,
        emailVerification: currentUser.emailVerification,
        role: resolveAppwriteRole(currentUser),
      });
      setIsDemoMode(false);
      localStorage.removeItem('skilltrack_demo_mode');
      localStorage.removeItem('skilltrack_demo_role');
    } catch (err: any) {
      console.error('[AuthContext] Login failed:', err);
      const msg = err?.message || 'Login failed. Please verify your credentials and try again.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    authEpochRef.current++;
    setLoading(true);
    setError(null);

    if (!isAppwriteConfigured()) {
      setUser({
        $id: 'user-' + Math.random().toString(36).substring(2, 9),
        name: name.trim(),
        email: email.trim(),
        role: 'student',
      });
      setIsDemoMode(true);
      localStorage.setItem('skilltrack_demo_mode', 'true');
      localStorage.setItem('skilltrack_demo_role', 'student');
      setLoading(false);
      return;
    }

    try {
      await account.create(ID.unique(), email, password, name);
      await account.createEmailPasswordSession(email, password);
      const currentUser: any = await account.get();
      setUser({
        $id: currentUser.$id,
        name: currentUser.name,
        email: currentUser.email,
        emailVerification: currentUser.emailVerification,
        role: resolveAppwriteRole(currentUser),
      });
      setIsDemoMode(false);
      localStorage.removeItem('skilltrack_demo_mode');
      localStorage.removeItem('skilltrack_demo_role');
    } catch (err: any) {
      console.error('[AuthContext] Registration failed:', err);
      const msg = err?.message || 'Registration failed. Please check your details.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    authEpochRef.current++;
    setLoading(true);
    try {
      if (isAppwriteConfigured() && !isDemoMode) {
        await account.deleteSession('current');
      }
    } catch (err) {
      console.warn('[AuthContext] Logout session deletion notice:', err);
    } finally {
      setUser(null);
      setIsDemoMode(false);
      localStorage.removeItem('skilltrack_demo_mode');
      localStorage.removeItem('skilltrack_demo_role');
      setLoading(false);
    }
  };

  const enterDemoMode = () => {
    authEpochRef.current++;
    setError(null);
    setUser(DEMO_USER);
    setIsDemoMode(true);
    setLoading(false);
    localStorage.setItem('skilltrack_demo_mode', 'true');
    localStorage.setItem('skilltrack_demo_role', 'student');
  };

  const enterDemoAdminMode = () => {
    if (isAppwriteConfigured()) {
      return;
    }
    authEpochRef.current++;
    setError(null);
    setUser(DEMO_ADMIN_USER);
    setIsDemoMode(true);
    setLoading(false);
    localStorage.setItem('skilltrack_demo_mode', 'true');
    localStorage.setItem('skilltrack_demo_role', 'admin');
  };

  const updateUserName = async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed || !user) return;
    if (isAppwriteConfigured() && !isDemoMode) {
      try {
        await account.updateName(trimmed);
      } catch {
        // non-blocking if offline
      }
    }
    setUser((prev) => (prev ? { ...prev, name: trimmed } : prev));
  };

  const requestPasswordReset = async (email: string) => {
    const trimmed = email.trim();
    if (!trimmed) throw new Error('Please enter your email address.');
    if (!isAppwriteConfigured()) {
      throw new Error('Password recovery requires a live Appwrite project with email delivery configured.');
    }
    try {
      await account.createRecovery(trimmed, `${window.location.origin}/login`);
    } catch (err: any) {
      throw new Error(
        err?.message || 'Could not send recovery email. Ensure Appwrite SMTP/Messaging is configured.'
      );
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode,
        error,
        login,
        register,
        logout,
        enterDemoMode,
        enterDemoAdminMode,
        updateUserName,
        requestPasswordReset,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
