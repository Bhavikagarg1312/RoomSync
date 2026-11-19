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
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between border-b border-sandstone/50 dark:border-[#382F2A] pb-4">
        <div>
          <h1 className="font-display font-semibold text-3xl text-espresso dark:text-warmLinen tracking-tight">
            My Listings
          </h1>
          <p className="text-xs text-espresso/60 dark:text-sandstone/70 mt-0.5">
            Manage your active accommodation listings in Delhi NCR.
          </p>
        </div>
        <Link
          href="/host/listings/new"
          className="px-4 py-2 rounded-btn bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso dark:hover:bg-clay dark:hover:text-warmLinen font-medium text-xs shadow-subtle transition flex items-center space-x-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Listing</span>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-20 text-xs text-espresso/50 dark:text-sandstone/50">Loading your listings...</div>
      ) : listings.length === 0 ? (
        <div className="text-center py-16 bg-warmLinen/80 dark:bg-[#201A16] rounded-card border border-sandstone/60 dark:border-[#382F2A] space-y-3 shadow-subtle">
          <Home className="w-10 h-10 text-clay/50 mx-auto" />
          <p className="font-display font-semibold text-lg text-espresso dark:text-warmLinen">You have not created any listings yet.</p>
          <Link
            href="/host/listings/new"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-btn bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso font-medium text-xs shadow-subtle transition"
          >
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((item) => (
            <div
              key={item.id}
              className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-5 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded-btn text-[10px] font-semibold uppercase tracking-wider bg-oat dark:bg-[#1A1613] text-clay dark:text-[#D4A385] border border-sandstone/40">
                    {item.property_type.toUpperCase()} • {item.room_type.replace('_', ' ')}
                  </span>
                  <span className="text-xs text-espresso/60 dark:text-sandstone/60">📍 {item.locality}</span>
                </div>
                <h3 className="font-display font-semibold text-xl text-espresso dark:text-warmLinen mt-1.5">{item.title}</h3>
                <div className="text-xs text-espresso/70 dark:text-sandstone/80 mt-1">
                  Rent: <strong className="text-espresso dark:text-warmLinen">₹{item.rent_per_person.toLocaleString()}</strong>/person (Total: ₹{item.total_rent.toLocaleString()})
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Link
                  href={`/listings/${item.id}`}
                  className="px-4 py-2 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-oat/40 dark:bg-[#25201C] hover:bg-oat text-xs font-medium text-espresso dark:text-sandstone flex items-center space-x-1.5 transition"
                >
                  <span>View Public Listing</span>
                  <ExternalLink className="w-3.5 h-3.5 text-clay" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
