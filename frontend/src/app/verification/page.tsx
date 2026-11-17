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
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Verification Centre</h1>
        <p className="text-xs text-slate-500">
          Complete transparent checks to build your Trust Card. Every check shows date, method, and explicit limitations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Verification Check 1: Simulated Demo ID Provider */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 text-brand-700 dark:text-brand-400 font-bold">
            <UserCheck className="w-5 h-5" />
            <h3>Simulated Identity Verification</h3>
          </div>

          {/* Mandatory Demo Label */}
          <div className="p-3 bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block">Demo verification — not a real identity check.</strong>
              <span>For prototype demonstration only. Real government IDs are never collected.</span>
            </div>
          </div>

          {demoIdSuccess ? (
            <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Demo identity verification passed and added to Trust Card!</span>
            </div>
          ) : (
            <form onSubmit={handleDemoIdVerify} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Simulated Document Type</label>
                <select
                  value={mockIdType}
                  onChange={(e) => setMockIdType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  <option value="Aadhaar Card (Simulated)">Aadhaar Card (Simulated)</option>
                  <option value="Passport (Simulated)">Passport (Simulated)</option>
                  <option value="Voter ID (Simulated)">Voter ID (Simulated)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Full Name on Document</label>
                <input
                  type="text"
                  required
                  value={fullNameOnDoc}
                  onChange={(e) => setFullNameOnDoc(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={demoIdLoading}
                className="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs transition disabled:opacity-50"
              >
                {demoIdLoading ? 'Simulating OCR check...' : 'Run Demo ID Verification'}
              </button>
            </form>
          )}
        </div>

        {/* Verification Check 2: College / Company Affiliation */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 text-brand-700 dark:text-brand-400 font-bold">
            <GraduationCap className="w-5 h-5" />
            <h3>College or Company Affiliation</h3>
          </div>

          <p className="text-xs text-slate-500">
            Upload your student ID card or corporate employee badge. Stored in strictly private storage for staff review.
          </p>

          {affiliationSuccess ? (
            <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Affiliation proof submitted for staff review!</span>
            </div>
          ) : (
            <form onSubmit={handleAffiliationUpload} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Affiliation Category</label>
                <select
                  value={affiliationType}
                  onChange={(e) => setAffiliationType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  <option value="student">Student (University / College ID)</option>
                  <option value="working_professional">Working Professional (Company Badge)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">ID Document File</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  required
                  onChange={(e) => setAffiliationFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={affiliationLoading || !affiliationFile}
                className="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs transition disabled:opacity-50"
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
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Your Current Trust Card</h2>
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
