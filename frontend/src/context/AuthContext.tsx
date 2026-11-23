'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
const getLocalItem = (key: string) => {
  if (typeof window !== 'undefined') {
    return window.localStorage.getItem(key);
  }
  return null;
};
const setLocalItem = (key: string, value: string) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(key, value);
  }
};
const removeLocalItem = (key: string) => {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(key);
  }
};
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface UserProfile {
  full_name: string;
  avatar_url?: string;
  bio?: string;
  occupation_type: string;
  institution_name?: string;
  gender?: string;
}

interface UserAccount {
  id: string;
  phone: string;
  role_preference: 'seeker' | 'host';
  is_active: boolean;
  roles: string[];
  profile?: UserProfile;
}

interface AuthContextType {
  user: UserAccount | null;
  activeRole: 'seeker' | 'host';
  isLoading: boolean;
  theme: 'light' | 'dark';
  login: (phone: string, otp: string, role?: 'seeker' | 'host') => Promise<UserAccount>;
  logout: () => void;
  refreshUser: () => Promise<UserAccount | null>;
  toggleTheme: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [activeRole, setActiveRole] = useState<'seeker' | 'host'>('seeker');
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const router = useRouter();

  // Sync active role from localStorage on client mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = getLocalItem('roomsync_active_role') as 'seeker' | 'host' | null;
      if (saved && saved !== activeRole) {
        setActiveRole(saved);
      }
    }
  }, []);

  const refreshUser = async (): Promise<UserAccount | null> => {
    try {
      const userData = await api.getMe();
      setUser(userData);
      const persistedRole = (userData.role_preference as 'seeker' | 'host') || 'seeker';
      setActiveRole(persistedRole);
      if (typeof window !== 'undefined') {
        setLocalItem('roomsync_active_role', persistedRole);
      }
      return userData;
    } catch (err) {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  };



  useEffect(() => {
    // Check saved theme
    const savedTheme = typeof window !== 'undefined' ? getLocalItem('roomsync_theme') as 'light' | 'dark' : null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
    // Check token
    const token = localStorage.getItem('roomsync_token');
    if (token) {
      refreshUser();
    } else {
      setIsLoading(false);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('roomsync_theme', nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
  };
  const login = async (phone: string, otp: string, role?: 'seeker' | 'host'): Promise<UserAccount> => {
    const res = await api.verifyOtp(phone, otp, role);
    if (typeof window !== 'undefined') {
      setLocalItem('roomsync_token', res.access_token);
      const active = (res.role_preference as 'seeker' | 'host') || role || 'seeker';
      setLocalItem('roomsync_active_role', active);
      setActiveRole(active);
    }
    const freshUser = await refreshUser();
    return (
      freshUser || {
        id: res.user_id,
        phone: res.phone,
        role_preference: (res.role_preference as 'seeker' | 'host') || role || 'seeker',
        is_active: true,
        roles: []
      }
    );
  };

  const logout = () => {
    if (typeof window !== 'undefined') {
      removeLocalItem('roomsync_token');
      removeLocalItem('roomsync_active_role');
    }
    setUser(null);
    setActiveRole('seeker');
  };

  return (
    <AuthContext.Provider value={{
      user,
      activeRole,
      isLoading,
      theme,
      login,
      logout,
      refreshUser,
      toggleTheme,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}


