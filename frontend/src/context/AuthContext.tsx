'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Language, translations } from '@/lib/i18n';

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
  lang: Language;
  t: typeof translations['en'];
  switchRole: (role: 'seeker' | 'host') => Promise<void>;
  login: (phone: string, otp: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  toggleTheme: () => void;
  toggleLang: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [activeRole, setActiveRole] = useState<'seeker' | 'host'>('seeker');
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [lang, setLang] = useState<Language>('en');

  const refreshUser = async () => {
    try {
      const userData = await api.getMe();
      setUser(userData);
      setActiveRole(userData.role_preference || 'seeker');
    } catch (err) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Check saved theme
    const savedTheme = localStorage.getItem('roomsync_theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }

    // Check saved lang
    const savedLang = localStorage.getItem('roomsync_lang') as Language;
    if (savedLang) setLang(savedLang);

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

  const toggleLang = () => {
    const nextLang = lang === 'en' ? 'hi' : 'en';
    setLang(nextLang);
    localStorage.setItem('roomsync_lang', nextLang);
  };

  const switchRole = async (role: 'seeker' | 'host') => {
    setActiveRole(role);
    if (user) {
      try {
        await api.switchRole(role);
        setUser({ ...user, role_preference: role });
      } catch (err) {
        console.error('Failed to sync role to backend:', err);
      }
    }
  };

  const login = async (phone: string, otp: string) => {
    const res = await api.verifyOtp(phone, otp);
    localStorage.setItem('roomsync_token', res.access_token);
    await refreshUser();
  };

  const logout = () => {
    localStorage.removeItem('roomsync_token');
    setUser(null);
    setActiveRole('seeker');
  };

  const t = translations[lang];

  return (
    <AuthContext.Provider value={{
      user,
      activeRole,
      isLoading,
      theme,
      lang,
      t,
      switchRole,
      login,
      logout,
      refreshUser,
      toggleTheme,
      toggleLang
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
