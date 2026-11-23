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
    return <div className="text-center py-24 text-xs text-espresso/50 dark:text-sandstone/50">Loading verified listing...</div>;
  }

  if (error || !listing) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-3">
        <p className="font-display font-semibold text-lg text-[#8E2833] dark:text-[#ECA1A9]">Error loading listing</p>
        <p className="text-xs text-espresso/60 dark:text-sandstone/70">{error || 'Listing not found.'}</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {/* Title & Location Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-clay dark:text-[#D4A385] uppercase tracking-wider mb-1">
            <span>{listing.property_type.toUpperCase()}</span>
            <span>•</span>
            <span>{listing.room_type.replace('_', ' ')}</span>
            <span>•</span>
            <span>{listing.furnishing_status.replace('_', ' ')}</span>
          </div>
          <h1 className="font-display font-semibold text-3xl sm:text-4xl text-espresso dark:text-warmLinen tracking-tight">
            {listing.title}
          </h1>
          <p className="text-xs text-espresso/60 dark:text-sandstone/70 mt-1 flex items-center space-x-1.5">
            <MapPin className="w-3.5 h-3.5 text-clay" />
            <span>Approx. 500m radius in {listing.locality}, {listing.city}</span>
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowReportModal(true)}
            className="p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] text-espresso/60 dark:text-sandstone/60 hover:text-[#8E2833] transition"
            title="Report this listing"
          >
            <Flag className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowApplyModal(true)}
            className="px-6 py-2.5 rounded-btn bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso dark:hover:bg-clay dark:hover:text-warmLinen font-medium text-xs sm:text-sm shadow-subtle transition flex items-center space-x-2"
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
          <div className="rounded-card border border-sandstone/60 dark:border-[#382F2A] overflow-hidden bg-oat/50 dark:bg-[#1A1613] aspect-video relative flex items-center justify-center shadow-subtle">
            {listing.media && listing.media.length > 0 ? (
              <img
                src={listing.media[0].url.startsWith("http") ? listing.media[0].url : `http://localhost:8000${listing.media[0].url}`}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-espresso/40 dark:text-sandstone/40 text-xs flex flex-col items-center space-y-2">
                <ShieldCheck className="w-10 h-10 text-clay opacity-60" />
                <span>RoomSync Verified Visual Space</span>
              </div>
            )}

            {listing.fresh_video_verified && (
              <div className="absolute top-4 left-4 bg-[#2F5831]/90 text-white px-3 py-1.5 rounded-btn text-xs font-semibold backdrop-blur-sm flex items-center space-x-1.5 shadow-subtle">
                <CheckCircle2 className="w-4 h-4" />
                <span>Fresh Walkthrough Video Verified</span>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 space-y-3 shadow-subtle">
            <h2 className="font-display font-semibold text-xl text-espresso dark:text-warmLinen">About this Space</h2>
            <p className="text-sm text-espresso/80 dark:text-sandstone leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>
          </div>

          {/* Amenities & House Rules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 space-y-3 shadow-subtle">
              <h3 className="font-display font-semibold text-base text-espresso dark:text-warmLinen">Included Amenities</h3>
              <ul className="text-xs text-espresso/70 dark:text-sandstone/80 space-y-2">
                {listing.amenities?.map((a: string, idx: number) => (
                  <li key={idx} className="flex items-center space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-clay" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 space-y-3 shadow-subtle">
              <h3 className="font-display font-semibold text-base text-espresso dark:text-warmLinen">House Rules & Terms</h3>
              <ul className="text-xs text-espresso/70 dark:text-sandstone/80 space-y-2">
                {listing.house_rules?.map((r: string, idx: number) => (
                  <li key={idx} className="flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-clay" />
                    <span>{r}</span>
                  </li>
                ))}
                <li className="pt-1 text-espresso/60 dark:text-sandstone/70">Minimum stay: {listing.min_stay_months} months</li>
                <li className="text-espresso/60 dark:text-sandstone/70">Available from: {listing.available_from}</li>
              </ul>
            </div>
          </div>

          {/* Approximate Location Map */}
          <div className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 space-y-4 shadow-subtle">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-semibold text-lg text-espresso dark:text-warmLinen">Location Privacy Guarantee</h3>
                <p className="text-xs text-espresso/60 dark:text-sandstone/70">Exact address is concealed until host deliberately shares it after mutual match confirmation.</p>
              </div>
              <Lock className="w-5 h-5 text-clay" />
            </div>

            {listing.can_see_exact_address && (
              <div className="p-3 bg-[#EBF3EA] dark:bg-[#1E2E20] border border-[#BCD4BC] dark:border-[#2F4732] rounded-btn text-xs text-[#2F5831] dark:text-[#A3D1A6]">
                <strong className="font-semibold">Revealed Exact Address:</strong> {listing.exact_address}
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
          <div className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 space-y-4 shadow-subtle">
            <h3 className="font-display font-semibold text-base text-espresso dark:text-warmLinen tracking-wide uppercase">
              Transparent Financial Breakdown
            </h3>

            <div className="space-y-2.5 text-xs text-espresso/70 dark:text-sandstone/80">
              <div className="flex justify-between items-center text-sm font-bold text-espresso dark:text-warmLinen pt-1 border-b border-sandstone/40 dark:border-[#332A24] pb-2">
                <span>Rent Per Person:</span>
                <span className="text-base text-clay dark:text-[#D4A385]">₹{listing.rent_per_person.toLocaleString()}/mo</span>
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
                <span className="font-semibold text-[#2F5831] dark:text-[#A3D1A6]">₹{listing.brokerage_charges.toLocaleString()} (Zero Brokerage)</span>
              </div>
            </div>

            <button
              onClick={() => setShowApplyModal(true)}
              className="w-full py-3 rounded-btn bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso dark:hover:bg-clay dark:hover:text-warmLinen font-medium text-xs sm:text-sm transition-colors shadow-subtle"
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
          <div className="bg-warmLinen dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="font-display font-semibold text-xl text-espresso dark:text-warmLinen">Apply to {listing.host_name || 'Host'}</h3>
            <p className="text-xs text-espresso/60 dark:text-sandstone/70">
              Introduce yourself, share your move-in timeline, and explain why you'd be a great flatmate.
            </p>

            {applySuccess ? (
              <div className="p-4 rounded-btn bg-[#EBF3EA] text-[#2F5831] dark:bg-[#1E2E20] dark:text-[#A3D1A6] text-center text-xs font-semibold">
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
                  className="w-full p-3 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-xs focus:outline-none focus:border-clay leading-relaxed"
                />

                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="px-4 py-2 rounded-btn text-xs font-semibold text-espresso/70 dark:text-sandstone hover:bg-oat"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={applying}
                    className="px-5 py-2 rounded-btn bg-espresso text-warmLinen text-xs font-medium hover:bg-clay dark:bg-warmLinen dark:text-espresso disabled:opacity-50 transition"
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
          <div className="bg-warmLinen dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="font-display font-semibold text-xl text-espresso dark:text-warmLinen">Report this Listing</h3>
            <p className="text-xs text-espresso/60 dark:text-sandstone/70">
              Help keep RoomSync safe. Reports are reviewed by staff within 24 hours.
            </p>

            {reportDone ? (
              <div className="p-4 rounded-btn bg-[#EBF3EA] text-[#2F5831] dark:bg-[#1E2E20] dark:text-[#A3D1A6] text-center text-xs font-semibold">
                Report submitted to staff queue. Thank you.
              </div>
            ) : (
              <form onSubmit={handleReport} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone block mb-1">Issue Category</label>
                  <select
                    value={reportCategory}
                    onChange={(e) => setReportCategory(e.target.value)}
                    className="w-full p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-xs"
                  >
                    <option value="scam">Suspected Advance Deposit Scam</option>
                    <option value="fake_listing">Misrepresented or Duplicate Media</option>
                    <option value="inappropriate">Inappropriate Content</option>
                    <option value="harassment">Host Misconduct</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone block mb-1">Explanation</label>
                  <textarea
                    rows={3}
                    required
                    value={reportDesc}
                    onChange={(e) => setReportDesc(e.target.value)}
                    placeholder="Provide specific details about why you are reporting this listing..."
                    className="w-full p-3 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-xs leading-relaxed"
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="px-4 py-2 rounded-btn text-xs font-semibold text-espresso/70 dark:text-sandstone hover:bg-oat"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reporting}
                    className="px-5 py-2 rounded-btn bg-[#8E2833] text-white text-xs font-medium hover:bg-[#A8323E] disabled:opacity-50 transition"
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
