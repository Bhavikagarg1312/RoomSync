'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import TrustCard from '@/components/TrustCard';
import MapComponent from '@/components/MapComponent';
import {
  ShieldCheck,
  MapPin,
  Lock,
  Eye,
  CheckCircle2,
  Calendar,
  Users,
  AlertTriangle,
  Send,
  Flag,
  Share2
} from 'lucide-react';

export default function ListingDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user } = useAuth();

  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Apply Modal state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyNote, setApplyNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);

  // Report Modal state
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportCategory, setReportCategory] = useState('scam');
  const [reportDesc, setReportDesc] = useState('');
  const [reporting, setReporting] = useState(false);
  const [reportDone, setReportDone] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.getListing(id)
      .then(setListing)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/auth/login');
      return;
    }
    setApplying(true);
    try {
      await api.createApplication(id, applyNote);
      setApplySuccess(true);
      setTimeout(() => {
        setShowApplyModal(false);
        router.push('/seeker/applications');
      }, 1500);
    } catch (err: any) {
      alert(err.message || 'Application failed.');
    } finally {
      setApplying(false);
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/auth/login');
      return;
    }
    setReporting(true);
    try {
      await api.reportEntity({
        target_type: 'listing',
        target_id: id,
        category: reportCategory,
        description: reportDesc
      });
      setReportDone(true);
      setTimeout(() => setShowReportModal(false), 1500);
    } catch (err: any) {
      alert(err.message || 'Report submission failed.');
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-sm text-slate-400">Loading verified listing...</div>;
  }

  if (error || !listing) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-3">
        <p className="font-bold text-rose-600">Error loading listing</p>
        <p className="text-xs text-slate-500">{error || 'Listing not found.'}</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Title & Location Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-brand-700 dark:text-brand-400 uppercase tracking-wider mb-1">
            <span>{listing.property_type.toUpperCase()}</span>
            <span>•</span>
            <span>{listing.room_type.replace('_', ' ')}</span>
            <span>•</span>
            <span>{listing.furnishing_status.replace('_', ' ')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {listing.title}
          </h1>
          <p className="text-xs text-slate-500 mt-1 flex items-center space-x-1">
            <MapPin className="w-3.5 h-3.5 text-brand-600" />
            <span>Approx. 500m radius in {listing.locality}, {listing.city}</span>
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowReportModal(true)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-rose-600 transition"
            title="Report this listing"
          >
            <Flag className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowApplyModal(true)}
            className="px-6 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm shadow-sm transition flex items-center space-x-2"
          >
            <Send className="w-4 h-4" />
            <span>Apply to Host</span>
          </button>
        </div>
      </div>

      {/* Media & Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Photos / Walkthrough Media Box */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-100 dark:bg-slate-900 aspect-video relative flex items-center justify-center">
            {listing.media && listing.media.length > 0 ? (
              <img
                src={listing.media[0].url}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-slate-400 text-xs flex flex-col items-center space-y-2">
                <ShieldCheck className="w-10 h-10 text-brand-600 opacity-60" />
                <span>RoomSync Verified Visual Space</span>
              </div>
            )}

            {listing.fresh_video_verified && (
              <div className="absolute top-4 left-4 bg-emerald-600/90 text-white px-3 py-1.5 rounded-xl text-xs font-semibold backdrop-blur-sm flex items-center space-x-1.5 shadow-md">
                <CheckCircle2 className="w-4 h-4" />
                <span>Fresh Walkthrough Video Verified</span>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-3 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">About this Space</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>
          </div>

          {/* Amenities & House Rules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-3 shadow-sm">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Included Amenities</h3>
              <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2">
                {listing.amenities?.map((a: string, idx: number) => (
                  <li key={idx} className="flex items-center space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-600" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-3 shadow-sm">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">House Rules & Terms</h3>
              <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2">
                {listing.house_rules?.map((r: string, idx: number) => (
                  <li key={idx} className="flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    <span>{r}</span>
                  </li>
                ))}
                <li className="pt-1 text-slate-500">Minimum stay: {listing.min_stay_months} months</li>
                <li className="text-slate-500">Available from: {listing.available_from}</li>
              </ul>
            </div>
          </div>

          {/* Approximate Location Map */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Location Privacy Guarantee</h3>
                <p className="text-xs text-slate-500">Exact address is concealed until host deliberately shares it after mutual match confirmation.</p>
              </div>
              <Lock className="w-5 h-5 text-amber-600" />
            </div>

            {listing.can_see_exact_address && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-300">
                <strong>Revealed Exact Address:</strong> {listing.exact_address}
              </div>
            )}

            <div className="h-[280px] w-full">
              <MapComponent
                center={[listing.approx_latitude, listing.approx_longitude]}
                zoom={14}
                listings={[listing]}
              />
            </div>
          </div>
        </div>

        {/* Sidebar: Transparent Pricing Breakdown & Trust Card */}
        <div className="space-y-6">
          {/* Rent Breakdown Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Transparent Financial Breakdown
            </h3>

            <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between items-center text-sm font-bold text-slate-900 dark:text-slate-100 pt-1 border-b pb-2">
                <span>Rent Per Person:</span>
                <span className="text-base text-brand-700 dark:text-brand-400">₹{listing.rent_per_person.toLocaleString()}/mo</span>
              </div>
              <div className="flex justify-between">
                <span>Total Property Rent:</span>
                <span>₹{listing.total_rent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Security Deposit:</span>
                <span>₹{listing.security_deposit.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Monthly Maintenance:</span>
                <span>₹{listing.maintenance_charges.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Brokerage:</span>
                <span className="font-semibold text-emerald-600">₹{listing.brokerage_charges.toLocaleString()} (Zero Brokerage)</span>
              </div>
            </div>

            <button
              onClick={() => setShowApplyModal(true)}
              className="w-full py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm transition shadow-sm"
            >
              Apply with Introductory Note
            </button>
          </div>

          {/* Itemised Trust Card */}
          {listing.trust_card && (
            <TrustCard trustData={listing.trust_card} />
          )}
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Apply to {listing.host_name || 'Host'}</h3>
            <p className="text-xs text-slate-500">
              Introduce yourself, share your move-in timeline, and explain why you'd be a great flatmate.
            </p>

            {applySuccess ? (
              <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-center text-xs font-semibold">
                Application submitted! Redirecting to applications tracker...
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                <textarea
                  rows={4}
                  required
                  value={applyNote}
                  onChange={(e) => setApplyNote(e.target.value)}
                  placeholder="Hi! I am a student at DU looking for a quiet, clean room. My budget aligns and I am ready to move in next month..."
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />

                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={applying}
                    className="px-5 py-2 rounded-xl bg-brand-700 text-white text-xs font-bold hover:bg-brand-800 disabled:opacity-50"
                  >
                    {applying ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Report this Listing</h3>
            <p className="text-xs text-slate-500">
              Help keep RoomSync safe. Reports are reviewed by staff within 24 hours.
            </p>

            {reportDone ? (
              <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-center text-xs font-semibold">
                Report submitted to staff queue. Thank you.
              </div>
            ) : (
              <form onSubmit={handleReport} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Issue Category</label>
                  <select
                    value={reportCategory}
                    onChange={(e) => setReportCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    <option value="scam">Suspected Advance Deposit Scam</option>
                    <option value="fake_listing">Misrepresented or Duplicate Media</option>
                    <option value="inappropriate">Inappropriate Content</option>
                    <option value="harassment">Host Misconduct</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Explanation</label>
                  <textarea
                    rows={3}
                    required
                    value={reportDesc}
                    onChange={(e) => setReportDesc(e.target.value)}
                    placeholder="Provide specific details about why you are reporting this listing..."
                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reporting}
                    className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50"
                  >
                    {reporting ? 'Reporting...' : 'Submit Report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
