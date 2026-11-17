'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Home, PlusCircle, ExternalLink, ShieldCheck, MapPin } from 'lucide-react';

export default function HostListingsPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      api.searchListings({})
        .then((data) => setListings(data.filter((l: any) => l.host_id === user.id)))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">My Listings</h1>
          <p className="text-xs text-slate-500">Manage your active accommodation listings in Delhi NCR.</p>
        </div>
        <Link
          href="/host/listings/new"
          className="px-4 py-2 rounded-xl bg-brand-700 text-white font-bold text-xs shadow-sm hover:bg-brand-800 transition flex items-center space-x-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Listing</span>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-slate-400">Loading your listings...</div>
      ) : listings.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
          <Home className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">You have not created any listings yet.</p>
          <Link
            href="/host/listings/new"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-brand-700 text-white font-bold text-xs"
          >
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700">
                    {item.property_type.toUpperCase()} • {item.room_type.replace('_', ' ')}
                  </span>
                  <span className="text-xs text-slate-400">📍 {item.locality}</span>
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 mt-1">{item.title}</h3>
                <div className="text-xs text-slate-500 mt-1">
                  Rent: <strong>₹{item.rent_per_person.toLocaleString()}</strong>/person (Total: ₹{item.total_rent.toLocaleString()})
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Link
                  href={`/listings/${item.id}`}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 flex items-center space-x-1"
                >
                  <span>View Public Listing</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
