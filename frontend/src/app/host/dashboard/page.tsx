'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Home, Users, PlusCircle, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';

export default function HostDashboardPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState<any[]>([]);
  const [applicantsCount, setApplicantsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [listingsData, appsData] = await Promise.all([
          api.searchListings({}),
          api.getMyApplications()
        ]);
        const myListings = listingsData.filter((l: any) => l.host_id === user?.id);
        const myApplicants = appsData.filter((a: any) => a.host_id === user?.id && a.status === 'pending_host_review');
        setListings(myListings);
        setApplicantsCount(myApplicants.length);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-brand-800 to-teal-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-brand-200">Host Operations • Delhi NCR</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold">Host Management Portal</h1>
        <p className="text-xs sm:text-sm text-brand-100 max-w-xl">
          Manage your verified spaces, respond to prospective flatmate applicants, and complete fresh video challenges.
        </p>
        <div className="pt-2">
          <Link
            href="/host/listings/new"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-white text-brand-900 font-bold text-xs shadow-sm hover:bg-brand-50 transition"
          >
            <PlusCircle className="w-3.5 h-3.5 text-brand-700" />
            <span>List a New Space</span>
          </Link>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/host/listings"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-2 hover:border-brand-500 transition"
        >
          <Home className="w-6 h-6 text-brand-700" />
          <span className="text-xs font-semibold text-slate-500 block">Active Listings</span>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{listings.length}</div>
        </Link>

        <Link
          href="/host/applicants"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-2 hover:border-brand-500 transition"
        >
          <Users className="w-6 h-6 text-amber-600" />
          <span className="text-xs font-semibold text-slate-500 block">Pending Applicants</span>
          <div className="text-2xl font-extrabold text-amber-600">{applicantsCount}</div>
        </Link>

        <Link
          href="/verification"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-2 hover:border-brand-500 transition"
        >
          <ShieldCheck className="w-6 h-6 text-emerald-600" />
          <span className="text-xs font-semibold text-slate-500 block">Trust Level</span>
          <div className="text-xl font-extrabold text-emerald-600">Standard Verified</div>
        </Link>
      </div>

      {/* Quick Checklist */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Host Trust & Quality Checklist</h2>
        <div className="space-y-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Phone number verified via OTP.</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Simulated identity check completed.</span>
          </div>
          <div className="flex items-center space-x-2 text-amber-600 font-semibold">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Fresh Walkthrough Video Challenge: Upload video holding challenge code to earn strong verification.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
