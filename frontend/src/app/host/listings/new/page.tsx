'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, Video, Clock, CheckCircle2, ArrowRight, ArrowLeft, Upload, AlertCircle } from 'lucide-react';

export default function CreateListingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [createdListingId, setCreatedListingId] = useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    locality: 'Saket',
    city: 'Delhi NCR',
    exact_address: '',
    property_type: '2bhk',
    room_type: 'private_room',
    total_rent: 28000,
    rent_per_person: 14000,
    security_deposit: 28000,
    maintenance_charges: 1500,
    brokerage_charges: 0,
    furnishing_status: 'semi_furnished',
    total_bedrooms: 2,
    total_bathrooms: 2,
    available_beds: 1,
    current_occupants: 1,
    host_relationship: 'existing_tenant',
    amenities: ['WiFi', 'Power Backup', 'RO Water'],
    house_rules: ['No Smoking Inside'],
    min_stay_months: 6,
    available_from: '2026-12-01'
  });

  // Fresh Video State
  const [challengeCode, setChallengeCode] = useState<string | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoSubmitted, setVideoSubmitted] = useState(false);

  const handleNext = async () => {
    if (step === 3) {
      // Create listing in backend
      setLoading(true);
      try {
        const res = await api.createListing(formData);
        setCreatedListingId(res.id);
        setStep(4);
      } catch (err: any) {
        alert(err.message || 'Error saving listing');
      } finally {
        setLoading(false);
      }
    } else {
      setStep(step + 1);
    }
  };

  const startFreshVideoChallenge = async () => {
    if (!createdListingId) return;
    setLoading(true);
    try {
      const res = await api.requestFreshVideoChallenge(createdListingId);
      setChallengeCode(res.challenge_code);
      setChallengeId(res.challenge_id);

      // Start 15-minute countdown timer
      let seconds = 15 * 60;
      const interval = setInterval(() => {
        seconds -= 1;
        setTimeLeft(seconds);
        if (seconds <= 0) {
          clearInterval(interval);
        }
      }, 1000);
    } catch (err: any) {
      alert(err.message || 'Failed to start video challenge');
    } finally {
      setLoading(false);
    }
  };

  const handleVideoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeId || !videoFile) return;
    setLoading(true);
    try {
      const form = new FormData();
      form.append('challenge_id', challengeId);
      form.append('video', videoFile);
      await api.submitFreshVideo(form);
      setVideoSubmitted(true);
    } catch (err: any) {
      alert(err.message || 'Failed to submit video');
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <span className="text-xs font-semibold text-brand-700 dark:text-brand-400">Step {step} of 4</span>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {step === 1 && 'Basic Space & Room Details'}
            {step === 2 && 'Transparent Financial Terms'}
            {step === 3 && 'Amenities & Private Address'}
            {step === 4 && 'Fresh Video Challenge & Trust'}
          </h1>
        </div>
      </div>

      {/* Step 1: Basics */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Listing Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Sunny 2BHK in Saket — Private Room for Flatmate"
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Locality</label>
              <select
                value={formData.locality}
                onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="Saket">Saket</option>
                <option value="Hauz Khas">Hauz Khas</option>
                <option value="Mukherjee Nagar">Mukherjee Nagar</option>
                <option value="Noida Sector 62">Noida Sector 62</option>
                <option value="Gurugram Cyber Hub">Gurugram Cyber Hub</option>
                <option value="Laxmi Nagar">Laxmi Nagar</option>
                <option value="Dwarka Sector 10">Dwarka Sector 10</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Property Type</label>
              <select
                value={formData.property_type}
                onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="1bhk">1 BHK</option>
                <option value="2bhk">2 BHK</option>
                <option value="3bhk">3 BHK</option>
                <option value="independent_house">Independent House</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Room Type</label>
              <select
                value={formData.room_type}
                onChange={(e) => setFormData({ ...formData, room_type: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="private_room">Private Room</option>
                <option value="shared_room">Shared Room</option>
                <option value="entire_flat">Entire Flat</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Your Relationship</label>
              <select
                value={formData.host_relationship}
                onChange={(e) => setFormData({ ...formData, host_relationship: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="existing_tenant">Existing Tenant Seeking Flatmate</option>
                <option value="owner">Direct Property Owner</option>
                <option value="property_manager">Authorised Property Manager</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the atmosphere, lifestyle expectations, current occupants..."
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
          </div>
        </div>
      )}

      {/* Step 2: Financials */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="p-3 bg-brand-50 dark:bg-brand-950 border border-brand-200 dark:border-brand-900 rounded-xl text-xs text-brand-900 dark:text-brand-300">
            💡 <strong>Transparent Pricing:</strong> Always distinguish total flat rent from per-person rent so seekers know their exact monthly commitment.
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Rent Per Person (₹)</label>
              <input
                type="number"
                value={formData.rent_per_person}
                onChange={(e) => setFormData({ ...formData, rent_per_person: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Total Flat Rent (₹)</label>
              <input
                type="number"
                value={formData.total_rent}
                onChange={(e) => setFormData({ ...formData, total_rent: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Security Deposit (₹)</label>
              <input
                type="number"
                value={formData.security_deposit}
                onChange={(e) => setFormData({ ...formData, security_deposit: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Monthly Maintenance (₹)</label>
              <input
                type="number"
                value={formData.maintenance_charges}
                onChange={(e) => setFormData({ ...formData, maintenance_charges: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Address & Privacy */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-900 rounded-xl text-xs text-amber-900 dark:text-amber-300">
            🔒 <strong>Address Privacy Guarantee:</strong> The exact address will NOT be visible on public searches. Only confirmed matched seekers receive it when you voluntarily share it.
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Exact Private Address</label>
            <textarea
              rows={2}
              required
              value={formData.exact_address}
              onChange={(e) => setFormData({ ...formData, exact_address: e.target.value })}
              placeholder="e.g. J-Block, House 42, 2nd Floor, Saket, New Delhi 110017"
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Furnishing Status</label>
              <select
                value={formData.furnishing_status}
                onChange={(e) => setFormData({ ...formData, furnishing_status: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="fully_furnished">Fully Furnished</option>
                <option value="semi_furnished">Semi Furnished</option>
                <option value="unfurnished">Unfurnished</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Available From</label>
              <input
                type="date"
                value={formData.available_from}
                onChange={(e) => setFormData({ ...formData, available_from: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Fresh Video Challenge */}
      {step === 4 && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center space-x-2 text-brand-700 dark:text-brand-400 font-bold">
              <Video className="w-5 h-5" />
              <h3>Fresh Video Walkthrough Challenge</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              To prove that you currently have physical access to the space and that photos are recent, record a 10-second continuous walkthrough video holding or speaking a single-use random server code.
            </p>

            {!challengeCode ? (
              <button
                type="button"
                onClick={startFreshVideoChallenge}
                disabled={loading}
                className="w-full py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs uppercase tracking-wider transition"
              >
                Generate Single-Use Challenge Code
              </button>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-center space-y-2">
                  <span className="text-xs font-medium text-slate-500">Your Unique Challenge Code:</span>
                  <div className="text-3xl font-mono font-black text-brand-700 dark:text-brand-400 tracking-widest">
                    {challengeCode}
                  </div>
                  <div className="flex items-center justify-center space-x-1.5 text-xs text-amber-600 font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Expires in: {formatTimer(timeLeft)}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Hold a paper showing this code or clearly speak this code while recording.
                  </p>
                </div>

                {videoSubmitted ? (
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 text-emerald-800 dark:text-emerald-300 text-xs text-center font-semibold">
                    ✅ Fresh video submitted! Staff will review it against code {challengeCode}. Your listing is now active.
                  </div>
                ) : (
                  <form onSubmit={handleVideoUpload} className="space-y-3">
                    <input
                      type="file"
                      accept="video/*"
                      required
                      onChange={(e) => setVideoFile(e.target.files ? e.target.files[0] : null)}
                      className="w-full text-xs"
                    />
                    <button
                      type="submit"
                      disabled={loading || !videoFile}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition disabled:opacity-50"
                    >
                      {loading ? 'Uploading...' : 'Submit Challenge Video'}
                    </button>
                  </form>
                )}

                {/* Mandatory Disclaimer */}
                <div className="p-3 bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl text-[11px] text-amber-900 dark:text-amber-300">
                  ⚠️ <strong>Transparency Disclaimer:</strong> Proves recency of physical access only; does not prove property ownership, rental authority, or absence of digital alterations.
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => router.push(`/listings/${createdListingId}`)}
              className="px-6 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs shadow-sm transition"
            >
              Finish & View Listing &rarr;
            </button>
          </div>
        </div>
      )}

      {/* Navigation Buttons for Steps 1-3 */}
      {step < 4 && (
        <div className="flex justify-between pt-4">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            disabled={loading}
            className="ml-auto px-6 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs shadow-sm transition flex items-center space-x-1.5"
          >
            <span>{step === 3 ? (loading ? 'Creating...' : 'Create & Proceed to Video') : 'Next'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
