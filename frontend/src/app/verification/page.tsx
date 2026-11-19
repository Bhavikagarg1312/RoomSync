'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import TrustCard from '@/components/TrustCard';
import { ShieldCheck, AlertTriangle, CheckCircle2, UserCheck, GraduationCap, Video, Upload } from 'lucide-react';

export default function VerificationCentrePage() {
  const { user } = useAuth();
  const [trustData, setTrustData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Demo ID form state
  const [mockIdType, setMockIdType] = useState('Aadhaar Card (Simulated)');
  const [fullNameOnDoc, setFullNameOnDoc] = useState(user?.profile?.full_name || 'Aarav Sharma');
  const [demoIdLoading, setDemoIdLoading] = useState(false);
  const [demoIdSuccess, setDemoIdSuccess] = useState(false);

  // Affiliation upload state
  const [affiliationType, setAffiliationType] = useState('student');
  const [affiliationFile, setAffiliationFile] = useState<File | null>(null);
  const [affiliationLoading, setAffiliationLoading] = useState(false);
  const [affiliationSuccess, setAffiliationSuccess] = useState(false);

  const fetchTrustData = async () => {
    if (!user) return;
    try {
      const data = await api.getTrustCard('user', user.id);
      setTrustData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrustData();
  }, [user]);

  const handleDemoIdVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setDemoIdLoading(true);
    try {
      await api.verifyDemoId({
        mock_id_type: mockIdType,
        full_name_on_doc: fullNameOnDoc,
        demo_notes: 'Prototype student verification demo'
      });
      setDemoIdSuccess(true);
      await fetchTrustData();
    } catch (err: any) {
      alert(err.message || 'Demo verification failed');
    } finally {
      setDemoIdLoading(false);
    }
  };

  const handleAffiliationUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!affiliationFile) return;
    setAffiliationLoading(true);
    try {
      const form = new FormData();
      form.append('affiliation_type', affiliationType);
      form.append('document', affiliationFile);
      await apiFetch('/trust/affiliation', { method: 'POST', body: form });
      setAffiliationSuccess(true);
      await fetchTrustData();
    } catch (err: any) {
      alert(err.message || 'Upload failed');
    } finally {
      setAffiliationLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div className="border-b border-sandstone/50 dark:border-[#382F2A] pb-4 space-y-1">
        <h1 className="font-display font-semibold text-3xl text-espresso dark:text-warmLinen tracking-tight">
          Verification Centre
        </h1>
        <p className="text-xs text-espresso/60 dark:text-sandstone/70">
          Complete transparent checks to build your Trust Card. Every check shows date, method, and explicit limitations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Verification Check 1: Simulated Demo ID Provider */}
        <div className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 shadow-subtle space-y-4">
          <div className="flex items-center space-x-2 text-clay dark:text-[#D4A385] font-semibold">
            <UserCheck className="w-5 h-5" />
            <h3 className="font-display font-semibold text-lg text-espresso dark:text-warmLinen">
              Simulated Identity Verification
            </h3>
          </div>

          {/* Mandatory Demo Label */}
          <div className="p-3 bg-[#FAF4E6] dark:bg-[#2D2616]/50 border border-[#E8D4A2] dark:border-[#4A3D20] rounded-btn text-xs text-[#7A5B15] dark:text-[#E2C783] flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 text-clay flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block font-semibold">Demo verification — not a real identity check.</strong>
              <span className="text-[11px] leading-relaxed">For prototype demonstration only. Real government IDs are never collected.</span>
            </div>
          </div>

          {demoIdSuccess ? (
            <div className="p-4 rounded-btn bg-[#EBF3EA] text-[#2F5831] dark:bg-[#1E2E20] dark:text-[#A3D1A6] border border-[#BCD4BC] dark:border-[#2F4732] text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Demo identity verification passed and added to Trust Card!</span>
            </div>
          ) : (
            <form onSubmit={handleDemoIdVerify} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone block mb-1">
                  Simulated Document Type
                </label>
                <select
                  value={mockIdType}
                  onChange={(e) => setMockIdType(e.target.value)}
                  className="w-full p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-xs focus:outline-none focus:border-clay"
                >
                  <option value="Aadhaar Card (Simulated)">Aadhaar Card (Simulated)</option>
                  <option value="Passport (Simulated)">Passport (Simulated)</option>
                  <option value="Voter ID (Simulated)">Voter ID (Simulated)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone block mb-1">
                  Full Name on Document
                </label>
                <input
                  type="text"
                  required
                  value={fullNameOnDoc}
                  onChange={(e) => setFullNameOnDoc(e.target.value)}
                  className="w-full p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-xs focus:outline-none focus:border-clay"
                />
              </div>

              <button
                type="submit"
                disabled={demoIdLoading}
                className="w-full py-2.5 rounded-btn bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso dark:hover:bg-clay dark:hover:text-warmLinen font-medium text-xs transition-colors shadow-subtle disabled:opacity-50"
              >
                {demoIdLoading ? 'Simulating OCR check...' : 'Run Demo ID Verification'}
              </button>
            </form>
          )}
        </div>

        {/* Verification Check 2: College / Company Affiliation */}
        <div className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 shadow-subtle space-y-4">
          <div className="flex items-center space-x-2 text-clay dark:text-[#D4A385] font-semibold">
            <GraduationCap className="w-5 h-5" />
            <h3 className="font-display font-semibold text-lg text-espresso dark:text-warmLinen">
              College or Company Affiliation
            </h3>
          </div>

          <p className="text-xs text-espresso/60 dark:text-sandstone/70 leading-relaxed">
            Upload your student ID card or corporate employee badge. Stored in strictly private storage for staff review.
          </p>

          {affiliationSuccess ? (
            <div className="p-4 rounded-btn bg-[#EBF3EA] text-[#2F5831] dark:bg-[#1E2E20] dark:text-[#A3D1A6] border border-[#BCD4BC] dark:border-[#2F4732] text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Affiliation proof submitted for staff review!</span>
            </div>
          ) : (
            <form onSubmit={handleAffiliationUpload} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone block mb-1">
                  Affiliation Category
                </label>
                <select
                  value={affiliationType}
                  onChange={(e) => setAffiliationType(e.target.value)}
                  className="w-full p-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-xs focus:outline-none focus:border-clay"
                >
                  <option value="student">Student (University / College ID)</option>
                  <option value="working_professional">Working Professional (Company Badge)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone block mb-1">
                  ID Document File
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  required
                  onChange={(e) => setAffiliationFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-espresso/70 dark:text-sandstone file:mr-2 file:py-1.5 file:px-3 file:rounded-btn file:border-0 file:text-xs file:font-medium file:bg-espresso file:text-warmLinen dark:file:bg-warmLinen dark:file:text-espresso hover:file:bg-clay cursor-pointer"
                />
              </div>

              <button
                type="submit"
                disabled={affiliationLoading || !affiliationFile}
                className="w-full py-2.5 rounded-btn bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso dark:hover:bg-clay dark:hover:text-warmLinen font-medium text-xs transition-colors shadow-subtle disabled:opacity-50"
              >
                {affiliationLoading ? 'Uploading to Private Storage...' : 'Upload Affiliation Proof'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Current Live Trust Card */}
      {trustData && (
        <div className="space-y-3">
          <h2 className="font-display font-semibold text-2xl text-espresso dark:text-warmLinen">
            Your Current Trust Card
          </h2>
          <TrustCard trustData={trustData} />
        </div>
      )}
    </div>
  );
}

async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('roomsync_token') : null;
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {})
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`http://localhost:8000/api/v1${endpoint}`, { ...options, headers });
  if (!res.ok) throw new Error('Request failed');
  return res.json();
}
