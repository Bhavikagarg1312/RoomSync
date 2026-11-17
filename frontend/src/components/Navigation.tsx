'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Search,
  FileText,
  Heart,
  MessageSquare,
  User as UserIcon,
  Home,
  Users,
  PlusCircle,
  ShieldCheck,
  Moon,
  Sun,
  Globe,
  ArrowRightLeft
} from 'lucide-react';

export default function Navigation() {
  const pathname = usePathname();
  const { user, activeRole, switchRole, theme, toggleTheme, lang, toggleLang, t } = useAuth();

  // If in onboarding or login, simplified navigation can be used
  const isAuthPage = pathname.startsWith('/auth');

  return (
    <>
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo & Locality Tag */}
          <div className="flex items-center space-x-3">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-brand-700 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                R
              </div>
              <span className="font-bold text-xl text-brand-800 dark:text-brand-500 tracking-tight">RoomSync</span>
            </Link>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-400 border border-brand-200 dark:border-brand-900">
              📍 Delhi NCR
            </span>
          </div>

          {/* Controls: Role Switcher, Language, Theme, User */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Seeking / Hosting Role Switcher Toggle */}
            {user && (
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                <button
                  onClick={() => switchRole('seeker')}
                  className={`px-3 py-1 rounded-full transition-all flex items-center space-x-1 ${
                    activeRole === 'seeker'
                      ? 'bg-brand-700 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <span>{t.seeking}</span>
                </button>
                <button
                  onClick={() => switchRole('host')}
                  className={`px-3 py-1 rounded-full transition-all flex items-center space-x-1 ${
                    activeRole === 'host'
                      ? 'bg-brand-700 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <span>{t.hosting}</span>
                </button>
              </div>
            )}

            {/* Language Toggle (EN / HI) */}
            <button
              onClick={toggleLang}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Toggle English / Hindi"
            >
              <span className="text-xs font-bold uppercase">{lang}</span>
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Toggle Dark Mode"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Staff Admin Link (if staff) */}
            {user?.roles?.includes('moderator') && (
              <Link
                href="/admin"
                className="hidden md:flex items-center space-x-1 text-xs font-medium bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2.5 py-1.5 rounded-md border border-amber-200 dark:border-amber-800"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            )}

            {/* Auth Link */}
            {!user ? (
              <Link
                href="/auth/login"
                className="bg-brand-700 hover:bg-brand-800 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg transition shadow-sm"
              >
                Sign In
              </Link>
            ) : (
              <Link
                href="/profile"
                className="flex items-center space-x-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-brand-700"
              >
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-700 dark:text-slate-200">
                  {user.profile?.full_name ? user.profile.full_name[0] : 'U'}
                </div>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Persistent Bottom Navigation Bar (Mobile-First) */}
      {!isAuthPage && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 sm:hidden">
          <div className="grid grid-cols-5 h-16">
            {activeRole === 'seeker' ? (
              <>
                <Link
                  href="/search"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/search' ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-slate-500'
                  }`}
                >
                  <Search className="w-5 h-5" />
                  <span className="text-[10px]">{t.explore}</span>
                </Link>

                <Link
                  href="/seeker/applications"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname.startsWith('/seeker/applications') ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-slate-500'
                  }`}
                >
                  <FileText className="w-5 h-5" />
                  <span className="text-[10px]">{t.applications}</span>
                </Link>

                <Link
                  href="/seeker/saved"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/seeker/saved' ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-slate-500'
                  }`}
                >
                  <Heart className="w-5 h-5" />
                  <span className="text-[10px]">{t.saved}</span>
                </Link>

                <Link
                  href="/messages"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname.startsWith('/messages') ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-slate-500'
                  }`}
                >
                  <MessageSquare className="w-5 h-5" />
                  <span className="text-[10px]">{t.messages}</span>
                </Link>

                <Link
                  href="/profile"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/profile' ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-slate-500'
                  }`}
                >
                  <UserIcon className="w-5 h-5" />
                  <span className="text-[10px]">{t.profile}</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/host/listings"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/host/listings' ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-slate-500'
                  }`}
                >
                  <Home className="w-5 h-5" />
                  <span className="text-[10px]">{t.myListings}</span>
                </Link>

                <Link
                  href="/host/applicants"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/host/applicants' ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-slate-500'
                  }`}
                >
                  <Users className="w-5 h-5" />
                  <span className="text-[10px]">{t.applicants}</span>
                </Link>

                <Link
                  href="/host/listings/new"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/host/listings/new' ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-brand-600'
                  }`}
                >
                  <PlusCircle className="w-5 h-5 text-brand-700" />
                  <span className="text-[10px] font-bold text-brand-700">{t.addListing}</span>
                </Link>

                <Link
                  href="/messages"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname.startsWith('/messages') ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-slate-500'
                  }`}
                >
                  <MessageSquare className="w-5 h-5" />
                  <span className="text-[10px]">{t.messages}</span>
                </Link>

                <Link
                  href="/profile"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/profile' ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-slate-500'
                  }`}
                >
                  <UserIcon className="w-5 h-5" />
                  <span className="text-[10px]">{t.profile}</span>
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </>
  );
}
