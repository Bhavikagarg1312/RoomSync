'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, User as UserIcon, ExternalLink, Settings, LogOut, CheckCircle2 } from 'lucide-react';

export default function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [occupation, setOccupation] = useState('student');
  const [institution, setInstitution] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (user?.profile) {
      setFullName(user.profile.full_name || '');
      setBio(user.profile.bio || '');
      setOccupation(user.profile.occupation_type || 'student');
      setInstitution(user.profile.institution_name || '');
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProfile({
        full_name: fullName,
        bio,
        occupation_type: occupation,
        institution_name: institution
      });
      setSavedSuccess(true);
      await refreshUser();
      setTimeout(() => setSavedSuccess(false), 2000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-4">
        <p className="text-sm text-espresso/60 dark:text-sandstone/70">Please sign in to view your profile.</p>
        <Link href="/auth/login" className="px-5 py-2.5 rounded-btn bg-espresso text-warmLinen dark:bg-warmLinen dark:text-espresso font-medium text-xs inline-block shadow-subtle hover:bg-clay">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      {/* Top Banner */}
      <div className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-card bg-espresso text-warmLinen dark:bg-warmLinen dark:text-espresso flex items-center justify-center font-display font-bold text-2xl shadow-subtle">
            {fullName ? fullName[0] : 'U'}
          </div>
          <div>
            <h1 className="font-display font-semibold text-2xl text-espresso dark:text-warmLinen tracking-tight">
              {fullName || 'RoomSync Member'}
            </h1>
            <p className="text-xs text-espresso/60 dark:text-sandstone/70 mt-0.5">
              {user.phone} • {user.role_preference === 'seeker' ? 'Room Seeker' : 'Property Host'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            href={`/users/${user.id}/preview`}
            className="px-3.5 py-2 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-oat/40 dark:bg-[#25201C] hover:bg-oat text-xs font-medium text-espresso dark:text-sandstone flex items-center space-x-1.5 transition"
          >
            <span>See What Others See</span>
            <ExternalLink className="w-3.5 h-3.5 text-clay" />
          </Link>
          <Link
            href="/verification"
            className="px-3.5 py-2 rounded-btn bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso dark:hover:bg-clay dark:hover:text-warmLinen text-xs font-medium flex items-center space-x-1.5 shadow-subtle transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verification Centre</span>
          </Link>
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 shadow-subtle space-y-5">
        <h2 className="font-display font-semibold text-xl text-espresso dark:text-warmLinen">
          Public Profile Details
        </h2>

        {savedSuccess && (
          <div className="p-3 rounded-btn bg-[#EBF3EA] text-[#2F5831] dark:bg-[#1E2E20] dark:text-[#A3D1A6] border border-[#BCD4BC] dark:border-[#2F4732] text-xs font-semibold flex items-center space-x-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Profile updated successfully!</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone block mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-xs focus:outline-none focus:border-clay"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone block mb-1">
                Occupation
              </label>
              <select
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-xs focus:outline-none focus:border-clay"
              >
                <option value="student">Student</option>
                <option value="working_professional">Working Professional</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone block mb-1">
              Institution / Employer Name
            </label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="e.g. Delhi University / Zomato"
              className="w-full p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-xs focus:outline-none focus:border-clay"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone block mb-1">
              About Me / Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share a brief introduction about your lifestyle, cleanliness habits, and routine..."
              className="w-full p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-xs focus:outline-none focus:border-clay leading-relaxed"
            />
          </div>

          <div className="flex justify-between items-center pt-2">
            <Link
              href="/settings/privacy"
              className="text-xs text-espresso/60 dark:text-sandstone/70 hover:text-clay dark:hover:text-clay flex items-center space-x-1.5 transition"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>DPDP Privacy & Data Settings</span>
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-btn bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso dark:hover:bg-clay dark:hover:text-warmLinen font-medium text-xs transition-colors shadow-subtle disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>

      {/* Logout Row */}
      <div className="text-right">
        <button
          onClick={logout}
          className="text-xs font-semibold text-[#8E2833] dark:text-[#ECA1A9] hover:underline inline-flex items-center space-x-1"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
