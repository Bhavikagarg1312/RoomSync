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
  const { user, activeRole, theme, toggleTheme } = useAuth();

  const isAuthPage = pathname.startsWith('/auth');

  return (
    <>
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-warmLinen/90 dark:bg-[#1A1613]/90 backdrop-blur-md border-b border-sandstone/40 dark:border-[#2F2722] transition-colors">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo & Locality Tag */}
          <div className="flex items-center space-x-3">
            <Link href={user ? (activeRole === 'host' ? '/host/dashboard' : '/seeker/dashboard') : '/'} className="flex items-center space-x-2.5 group">
              <div className="w-8 h-8 rounded-md bg-espresso dark:bg-warmLinen flex items-center justify-center text-warmLinen dark:text-espresso font-display font-bold text-lg shadow-subtle group-hover:bg-clay dark:group-hover:bg-clay dark:group-hover:text-warmLinen transition-colors">
                R
              </div>
              <span className="font-display font-semibold text-2xl text-espresso dark:text-warmLinen tracking-tight">
                RoomSync
              </span>
            </Link>
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-oat/70 text-espresso/80 dark:bg-[#25201C] dark:text-sandstone border border-sandstone/50 dark:border-[#382F2A]">
              Delhi NCR
            </span>
          </div>

          {/* Controls: Theme, User */}
          <div className="flex items-center space-x-2 sm:space-x-3">

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-btn text-espresso/80 dark:text-sandstone hover:bg-sandstone/25 dark:hover:bg-[#2A231E] transition border border-transparent hover:border-sandstone/40"
              title="Toggle Dark Mode"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Staff Admin Link (if staff) */}
            {user?.roles?.includes('moderator') && (
              <Link
                href="/admin"
                className="hidden md:flex items-center space-x-1 text-xs font-semibold bg-clay/10 text-clay dark:bg-clay/20 dark:text-[#D4A385] px-3 py-1.5 rounded-btn border border-clay/30 hover:bg-clay/20 transition"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            )}

            {/* Auth Link */}
            {!user ? (
              <Link
                href="/auth/login"
                className="bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso dark:hover:bg-clay dark:hover:text-warmLinen text-xs sm:text-sm font-medium px-4 py-2 rounded-btn transition-colors shadow-subtle"
              >
                Sign In
              </Link>
            ) : (
              <Link
                href="/profile"
                className="flex items-center space-x-2 text-xs font-medium text-espresso dark:text-sandstone hover:text-clay dark:hover:text-clay transition"
              >
                <div className="w-8 h-8 rounded-full bg-sandstone/40 dark:bg-[#322923] border border-sandstone/60 dark:border-[#3D332B] flex items-center justify-center font-bold text-espresso dark:text-warmLinen text-xs">
                  {user.profile?.full_name ? user.profile.full_name[0] : 'U'}
                </div>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Persistent Bottom Navigation Bar (Mobile-First) */}
      {!isAuthPage && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-warmLinen/95 dark:bg-[#1A1613]/95 backdrop-blur-md border-t border-sandstone/40 dark:border-[#2F2722] sm:hidden transition-colors">
          <div className="grid grid-cols-5 h-16">
            {activeRole === 'seeker' ? (
              <>
                <Link
                  href="/search"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/search' ? 'text-clay font-bold' : 'text-espresso/60 dark:text-sandstone/60'
                  }`}
                >
                  <Search className="w-5 h-5" />
                  <span className="text-[10px] tracking-tight">Explore</span>
                </Link>

                <Link
                  href="/seeker/applications"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname.startsWith('/seeker/applications') ? 'text-clay font-bold' : 'text-espresso/60 dark:text-sandstone/60'
                  }`}
                >
                  <FileText className="w-5 h-5" />
                  <span className="text-[10px] tracking-tight">Applications</span>
                </Link>

                <Link
                  href="/seeker/saved"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/seeker/saved' ? 'text-clay font-bold' : 'text-espresso/60 dark:text-sandstone/60'
                  }`}
                >
                  <Heart className="w-5 h-5" />
                  <span className="text-[10px] tracking-tight">Saved</span>
                </Link>

                <Link
                  href="/messages"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname.startsWith('/messages') ? 'text-clay font-bold' : 'text-espresso/60 dark:text-sandstone/60'
                  }`}
                >
                  <MessageSquare className="w-5 h-5" />
                  <span className="text-[10px] tracking-tight">Messages</span>
                </Link>

                <Link
                  href="/profile"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/profile' ? 'text-clay font-bold' : 'text-espresso/60 dark:text-sandstone/60'
                  }`}
                >
                  <UserIcon className="w-5 h-5" />
                  <span className="text-[10px] tracking-tight">Profile</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/host/listings"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/host/listings' ? 'text-clay font-bold' : 'text-espresso/60 dark:text-sandstone/60'
                  }`}
                >
                  <Home className="w-5 h-5" />
                  <span className="text-[10px] tracking-tight">My Listings</span>
                </Link>

                <Link
                  href="/host/applicants"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/host/applicants' ? 'text-clay font-bold' : 'text-espresso/60 dark:text-sandstone/60'
                  }`}
                >
                  <Users className="w-5 h-5" />
                  <span className="text-[10px] tracking-tight">Applicants</span>
                </Link>

                <Link
                  href="/host/listings/new"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/host/listings/new' ? 'text-clay font-bold' : 'text-clay/80'
                  }`}
                >
                  <PlusCircle className="w-5 h-5 text-clay" />
                  <span className="text-[10px] font-bold text-clay">Add Listing</span>
                </Link>

                <Link
                  href="/messages"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname.startsWith('/messages') ? 'text-clay font-bold' : 'text-espresso/60 dark:text-sandstone/60'
                  }`}
                >
                  <MessageSquare className="w-5 h-5" />
                  <span className="text-[10px] tracking-tight">Messages</span>
                </Link>

                <Link
                  href="/profile"
                  className={`flex flex-col items-center justify-center space-y-1 ${
                    pathname === '/profile' ? 'text-clay font-bold' : 'text-espresso/60 dark:text-sandstone/60'
                  }`}
                >
                  <UserIcon className="w-5 h-5" />
                  <span className="text-[10px] tracking-tight">Profile</span>
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </>
  );
}




