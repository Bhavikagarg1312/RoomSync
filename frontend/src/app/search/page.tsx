'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import MapComponent from '@/components/MapComponent';
import { Search as SearchIcon, Filter, Map, List, ShieldCheck, Video, Heart, ArrowUpDown, AlertCircle } from 'lucide-react';

function SearchContent() {
  const searchParams = useSearchParams();
  const initialLocality = searchParams?.get('locality') || '';

  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [locality, setLocality] = useState(initialLocality);
  const [maxRent, setMaxRent] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [furnishing, setFurnishing] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (initialLocality) {
      setLocality(initialLocality);
    }
  }, [initialLocality]);

  const fetchListings = async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = {};
      if (locality) params.locality = locality;
      if (maxRent) params.max_rent = maxRent;
      if (propertyType) params.property_type = propertyType;
      if (furnishing) params.furnishing = furnishing;

      const data = await api.searchListings(params);
      setListings(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to connect to RoomSync backend API (http://localhost:8000).');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [locality, maxRent, propertyType, furnishing]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Top Search & Filter Bar */}
      <div className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-4 shadow-subtle space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <SearchIcon className="w-4 h-4 absolute left-3.5 top-3.5 text-espresso/50 dark:text-sandstone/50" />
            <input
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="Search locality in Delhi NCR (Saket, Hauz Khas, Noida...)"
              className="w-full pl-10 pr-4 py-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-sm focus:outline-none focus:border-clay"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-oat/40 dark:bg-[#25201C] hover:bg-oat text-xs font-medium text-espresso dark:text-sandstone flex items-center space-x-1.5 transition"
            >
              <Filter className="w-4 h-4 text-clay" />
              <span>Filters</span>
            </button>

            {/* List / Map Toggle */}
            <div className="flex items-center bg-oat/50 dark:bg-[#25201C] p-0.5 rounded-full border border-sandstone/50 dark:border-[#382F2A]">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center space-x-1 transition ${
                  viewMode === 'list'
                    ? 'bg-espresso text-warmLinen dark:bg-warmLinen dark:text-espresso shadow-subtle'
                    : 'text-espresso/70 dark:text-sandstone hover:text-espresso dark:hover:text-warmLinen'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">List</span>
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center space-x-1 transition ${
                  viewMode === 'map'
                    ? 'bg-espresso text-warmLinen dark:bg-warmLinen dark:text-espresso shadow-subtle'
                    : 'text-espresso/70 dark:text-sandstone hover:text-espresso dark:hover:text-warmLinen'
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Drawer / Panel */}
        {showFilters && (
          <div className="pt-3 border-t border-sandstone/30 dark:border-[#332A24] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-semibold text-espresso/80 dark:text-sandstone block mb-1">Max Rent / Person</label>
              <select
                value={maxRent}
                onChange={(e) => setMaxRent(e.target.value)}
                className="w-full p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen"
              >
                <option value="">Any Budget</option>
                <option value="10000">Up to ₹10,000</option>
                <option value="15000">Up to ₹15,000</option>
                <option value="20000">Up to ₹20,000</option>
                <option value="30000">Up to ₹30,000</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-espresso/80 dark:text-sandstone block mb-1">Property Type</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen"
              >
                <option value="">All Types</option>
                <option value="1bhk">1 BHK</option>
                <option value="2bhk">2 BHK</option>
                <option value="3bhk">3 BHK</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-espresso/80 dark:text-sandstone block mb-1">Furnishing</label>
              <select
                value={furnishing}
                onChange={(e) => setFurnishing(e.target.value)}
                className="w-full p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen"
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

      {error && (
        <div className="p-4 bg-[#FCECEE] text-[#8E2833] dark:bg-[#30181A] dark:text-[#ECA1A9] border border-[#EFAEB6] dark:border-[#4E2429] rounded-card text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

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
          <div className="flex items-center justify-between text-xs text-espresso/60 dark:text-sandstone/70 px-1">
            <span>Showing {listings.length} verified listings in Delhi NCR</span>
            <span className="flex items-center space-x-1">
              <span>🛡️ Approximate 500m location privacy</span>
            </span>
          </div>

          {loading ? (
            <div className="text-center py-20 text-xs text-espresso/50 dark:text-sandstone/50">Loading verified listings...</div>
          ) : listings.length === 0 && !error ? (
            <div className="text-center py-16 bg-warmLinen/60 dark:bg-[#201A16] rounded-card border border-sandstone/60 dark:border-[#382F2A] space-y-2">
              <p className="font-display font-semibold text-lg text-espresso dark:text-warmLinen">No matching listings found.</p>
              <p className="text-xs text-espresso/60 dark:text-sandstone/70">Try adjusting your locality or rent filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((item) => (
                <Link
                  key={item.id}
                  href={`/listings/${item.id}`}
                  className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card overflow-hidden shadow-subtle hover:border-clay transition-all duration-200 group flex flex-col"
                >
                  {/* Image Header */}
                  <div className="h-48 bg-oat/60 dark:bg-[#1A1613] relative flex items-center justify-center overflow-hidden">
                    {item.cover_image_url ? (
                      <img
                        src={item.cover_image_url.startsWith("http") ? item.cover_image_url : `http://localhost:8000${item.cover_image_url}`}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="text-espresso/40 dark:text-sandstone/40 text-xs flex flex-col items-center space-y-1">
                        <Map className="w-8 h-8 opacity-40" />
                        <span>RoomSync Verified Space</span>
                      </div>
                    )}

                    {/* Verified Badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-1 rounded-btn text-[10px] font-semibold bg-warmLinen/90 dark:bg-[#1A1613]/90 text-espresso dark:text-warmLinen backdrop-blur-sm border border-sandstone/50 dark:border-[#382F2A] flex items-center space-x-1 shadow-subtle">
                        <ShieldCheck className="w-3 h-3 text-clay" />
                        <span>Trust: {item.host_trust_level || 'Verified'}</span>
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3">
                      <span className="px-2.5 py-0.5 rounded-btn text-[10px] font-medium bg-espresso/80 text-warmLinen backdrop-blur-sm">
                        📍 ~500m around {item.locality}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-clay dark:text-[#D4A385] uppercase tracking-wider">
                          {item.room_type.replace('_', ' ')} • {item.property_type.toUpperCase()}
                        </span>
                        <span className="text-xs text-espresso/60 dark:text-sandstone/60">
                          {item.furnishing_status.replace('_', ' ')}
                        </span>
                      </div>

                      <h3 className="font-display font-semibold text-lg text-espresso dark:text-warmLinen line-clamp-1 mt-1 group-hover:text-clay transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-espresso/70 dark:text-sandstone/80 line-clamp-2 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {/* Transparent Rent Breakdown */}
                    <div className="pt-2.5 border-t border-sandstone/40 dark:border-[#332A24] flex items-end justify-between">
                      <div>
                        <div className="text-[11px] text-espresso/60 dark:text-sandstone/60">Rent per person</div>
                        <div className="text-lg font-bold text-espresso dark:text-warmLinen">
                          ₹{item.rent_per_person.toLocaleString()}
                          <span className="text-xs font-normal text-espresso/60 dark:text-sandstone/60">/mo</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-espresso/50 dark:text-sandstone/60">Total Flat Rent</div>
                        <div className="text-xs font-semibold text-espresso/80 dark:text-sandstone">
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

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="max-w-6xl mx-auto px-4 py-20 text-center text-xs text-espresso/50">Loading search...</div>}>
      <SearchContent />
    </Suspense>
  );
}
