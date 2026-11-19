'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Heart, ArrowRight } from 'lucide-react';

export default function SavedListingsPage() {
  const { user } = useAuth();
  const [saved, setSaved] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      api.getSavedListings()
        .then(setSaved)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Saved Rooms</h1>
        <p className="text-xs text-slate-500">Your bookmarked listings in Delhi NCR.</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-slate-400">Loading saved rooms...</div>
      ) : saved.length === 0 ? (
        <div className="text-center py-12 bg-warmLinen dark:bg-[#1A1613] rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
          <Heart className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No rooms saved yet.</p>
          <Link
            href="/search"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-brand-700 text-white font-bold text-xs"
          >
            <span>Explore Rooms</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {saved.map((item) => (
            <Link
              key={item.id}
              href={`/listings/${item.id}`}
              className="bg-warmLinen dark:bg-[#1A1613] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:border-brand-500 transition flex items-center justify-between"
            >
              <div>
                <span className="text-[10px] font-bold text-brand-700 uppercase">{item.locality}</span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{item.title}</h3>
                <div className="text-xs text-slate-500">₹{item.rent_per_person.toLocaleString()}/mo</div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
