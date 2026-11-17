'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import MapComponent from '@/components/MapComponent';
import { Search as SearchIcon, Filter, Map, List, ShieldCheck, Video, Heart, ArrowUpDown } from 'lucide-react';

export default function SearchPage() {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [locality, setLocality] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [furnishing, setFurnishing] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (locality) params.locality = locality;
      if (maxRent) params.max_rent = maxRent;
      if (propertyType) params.property_type = propertyType;
      if (furnishing) params.furnishing = furnishing;

      const data = await api.searchListings(params);
      setListings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [locality, maxRent, propertyType, furnishing]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Top Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <SearchIcon className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="Search locality in Delhi NCR (Saket, Hauz Khas, Noida...)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold flex items-center space-x-1.5 hover:bg-slate-50 transition"
            >
              <Filter className="w-4 h-4 text-brand-700" />
              <span>Filters</span>
            </button>

            {/* List / Map Toggle */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <List className="w-4 h-4" />
                <span className="hidden sm:inline">List</span>
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition ${
                  viewMode === 'map'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Map className="w-4 h-4" />
                <span className="hidden sm:inline">Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Drawer / Panel */}
        {showFilters && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-semibold text-slate-600 dark:text-slate-400 block mb-1">Max Rent / Person</label>
              <select
                value={maxRent}
                onChange={(e) => setMaxRent(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="">Any Budget</option>
                <option value="10000">Up to ₹10,000</option>
                <option value="15000">Up to ₹15,000</option>
                <option value="20000">Up to ₹20,000</option>
                <option value="30000">Up to ₹30,000</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-600 dark:text-slate-400 block mb-1">Property Type</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="">All Types</option>
                <option value="1bhk">1 BHK</option>
                <option value="2bhk">2 BHK</option>
                <option value="3bhk">3 BHK</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-600 dark:text-slate-400 block mb-1">Furnishing</label>
              <select
                value={furnishing}
                onChange={(e) => setFurnishing(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="">Any Furnishing</option>
                <option value="fully_furnished">Fully Furnished</option>
                <option value="semi_furnished">Semi Furnished</option>
                <option value="unfurnished">Unfurnished</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Main Content: List or Map View */}
      {viewMode === 'map' ? (
        <div className="h-[550px] w-full">
          <MapComponent
            center={[28.5355, 77.2410]} // Delhi NCR Center
            zoom={11}
            listings={listings}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>Showing {listings.length} verified listings in Delhi NCR</span>
            <span className="flex items-center space-x-1">
              <span>🛡️ Approximate 500m location privacy</span>
            </span>
          </div>

          {loading ? (
            <div className="text-center py-12 text-sm text-slate-400">Loading listings...</div>
          ) : listings.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
              <p className="font-semibold text-slate-700 dark:text-slate-300">No matching listings found.</p>
              <p className="text-xs text-slate-400">Try adjusting your locality or rent filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((item) => (
                <Link
                  key={item.id}
                  href={`/listings/${item.id}`}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:border-brand-500 transition group flex flex-col"
                >
                  {/* Image Header */}
                  <div className="h-44 bg-slate-100 dark:bg-slate-800 relative flex items-center justify-center overflow-hidden">
                    {item.cover_image_url ? (
                      <img
                        src={item.cover_image_url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="text-slate-400 text-xs flex flex-col items-center space-y-1">
                        <Map className="w-8 h-8 opacity-40" />
                        <span>RoomSync Verified Space</span>
                      </div>
                    )}

                    {/* Verified Badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-white/90 dark:bg-slate-900/90 text-brand-800 dark:text-brand-300 backdrop-blur-sm border border-slate-200/50 flex items-center space-x-1 shadow-sm">
                        <ShieldCheck className="w-3 h-3 text-brand-600" />
                        <span>Trust: {item.host_trust_level}</span>
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-black/60 text-white backdrop-blur-sm">
                        📍 ~500m around {item.locality}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-brand-700 dark:text-brand-400 uppercase tracking-wider">
                          {item.room_type.replace('_', ' ')} • {item.property_type.toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-400">
                          {item.furnishing_status.replace('_', ' ')}
                        </span>
                      </div>

                      <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 line-clamp-1 mt-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                        {item.description}
                      </p>
                    </div>

                    {/* Transparent Rent Breakdown */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-end justify-between">
                      <div>
                        <div className="text-xs text-slate-400">Rent per person</div>
                        <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                          ₹{item.rent_per_person.toLocaleString()}
                          <span className="text-xs font-normal text-slate-500">/mo</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-slate-400">Total Flat Rent</div>
                        <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                          ₹{item.total_rent.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
