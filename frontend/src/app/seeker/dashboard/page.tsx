'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Search, FileText, MessageSquare, ArrowRight, ShieldCheck, MapPin } from 'lucide-react';

export default function SeekerDashboardPage() {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [listingsData, appsData] = await Promise.all([
          api.searchListings({}),
          api.getMyApplications()
        ]);
        setRecommendations(listingsData.slice(0, 3));
        setApplications(appsData.filter((a: any) => a.seeker_id === user?.id));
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
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-warmLinen to-clay text-white rounded-3xl p-6 sm:p-8 shadow-sm space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-brand-200">Seeker Hub • Delhi NCR</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold">
          Welcome back, {user?.profile?.full_name ? user.profile.full_name.split(' ')[0] : 'Member'}!
        </h1>
        <p className="text-xs sm:text-sm text-brand-100 max-w-xl">
          Track your room applications, verify lifestyle compatibility, and discover verified rooms in Saket, Hauz Khas, and Noida.
        </p>

        <div className="pt-2">
          <Link
            href="/search"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-white text-brand-900 font-bold text-xs shadow-sm hover:bg-brand-50 transition"
          >
            <Search className="w-3.5 h-3.5 text-brand-700" />
            <span>Search Delhi NCR Listings</span>
          </Link>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          href="/search"
          className="bg-warmLinen dark:bg-[#1A1613] border border-sandstone dark:border-sandstone/80 rounded-2xl p-4 shadow-sm hover:border-brand-500 transition text-center space-y-2"
        >
          <Search className="w-6 h-6 text-brand-600 mx-auto" />
          <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">Explore Rooms</span>
          <span className="block text-[10px] text-slate-400">Delhi NCR Map</span>
        </Link>

        <Link
          href="/seeker/applications"
          className="bg-warmLinen dark:bg-[#1A1613] border border-sandstone dark:border-sandstone/80 rounded-2xl p-4 shadow-sm hover:border-brand-500 transition text-center space-y-2"
        >
          <FileText className="w-6 h-6 text-brand-600 mx-auto" />
          <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">Applications</span>
          <span className="block text-[10px] text-slate-400">{applications.length} submitted</span>
        </Link>

        <Link
          href="/messages"
          className="bg-warmLinen dark:bg-[#1A1613] border border-sandstone dark:border-sandstone/80 rounded-2xl p-4 shadow-sm hover:border-brand-500 transition text-center space-y-2"
        >
          <MessageSquare className="w-6 h-6 text-brand-600 mx-auto" />
          <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">Match Chat</span>
          <span className="block text-[10px] text-slate-400">Private & Safe</span>
        </Link>

        <Link
          href="/verification"
          className="bg-warmLinen dark:bg-[#1A1613] border border-sandstone dark:border-sandstone/80 rounded-2xl p-4 shadow-sm hover:border-brand-500 transition text-center space-y-2"
        >
          <ShieldCheck className="w-6 h-6 text-emerald-600 mx-auto" />
          <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">Trust Card</span>
          <span className="block text-[10px] text-slate-400">Manage Checks</span>
        </Link>
      </div>

      {/* Featured Verified Listings */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-espresso dark:text-slate-100">Featured Verified Listings</h2>
          <Link href="/search" className="text-xs font-semibold text-brand-700 dark:text-brand-400 hover:underline">
            View All &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendations.map((item) => (
            <Link
              key={item.id}
              href={`/listings/${item.id}`}
              className="bg-warmLinen dark:bg-[#1A1613] border border-sandstone dark:border-sandstone/80 rounded-2xl overflow-hidden shadow-sm hover:border-brand-500 transition flex flex-col justify-between"
            >
              <div className="p-4 space-y-2">
                <span className="text-[10px] font-bold text-brand-700 dark:text-brand-400 uppercase tracking-wider">
                  {item.locality} • {item.property_type.toUpperCase()}
                </span>
                <h3 className="font-bold text-sm text-espresso dark:text-slate-100 line-clamp-1">{item.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
              </div>

              <div className="p-4 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400">Rent / person</span>
                  <div className="text-base font-extrabold text-espresso dark:text-slate-100">
                    ₹{item.rent_per_person.toLocaleString()}
                  </div>
                </div>
                <span className="text-xs font-semibold text-brand-700">Details &rarr;</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
