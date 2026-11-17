'use client';

import React, { useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, Download, Trash2, CheckCircle2, Lock, FileText } from 'lucide-react';

export default function PrivacySettingsPage() {
  const { user, logout } = useAuth();
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleExport = async () => {
    setDownloading(true);
    try {
      const data = await api.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `roomsync-data-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(err.message || 'Export failed');
    } finally {
      setDownloading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to deactivate your account? Your private documents will be queued for permanent deletion under the 30-day retention schedule.')) {
      return;
    }
    setDeleting(true);
    try {
      await api.deleteAccount();
      alert('Your account has been deactivated. Signing you out.');
      logout();
    } catch (err: any) {
      alert(err.message || 'Deletion failed');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
          <Lock className="w-6 h-6 text-brand-700" />
          <span>Privacy & Data Protection Centre</span>
        </h1>
        <p className="text-xs text-slate-500">
          In alignment with India's Digital Personal Data Protection (DPDP) Act, manage your consents, data exports, and erasure rights.
        </p>
      </div>

      {/* DPDP Principles Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Our Privacy Principles</h2>
        <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2">
          <li className="flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span><strong>Data Minimisation:</strong> We collect only the data necessary to arrange roommate matching. Exact addresses and phone numbers are hidden by default.</span>
          </li>
          <li className="flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span><strong>Private Object Storage:</strong> Private lease agreements, student IDs, and fresh challenge recordings are stored in secure buckets accessible only via 5-minute signed tokens.</span>
          </li>
          <li className="flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span><strong>Purpose Limitation:</strong> We never sell personal contact numbers or lifestyle habits to third-party telemarketers.</span>
          </li>
        </ul>
      </div>

      {/* Data Subject Rights (Portability & Erasure) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Export Data */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Download className="w-4 h-4 text-brand-700" />
              <span>Right to Data Portability</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Download a machine-readable JSON bundle containing your profile, preferences, consents, listings, and applications.
            </p>
          </div>
          <button
            onClick={handleExport}
            disabled={downloading}
            className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center justify-center space-x-1.5 transition"
          >
            <Download className="w-4 h-4" />
            <span>{downloading ? 'Exporting...' : 'Download My Data (JSON)'}</span>
          </button>
        </div>

        {/* Delete Account */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-rose-600 flex items-center space-x-2">
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>Right to Erasure</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Deactivate your account and trigger permanent deletion of your private identity documents according to our 30-day retention schedule.
            </p>
          </div>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center space-x-1.5 transition"
          >
            <Trash2 className="w-4 h-4" />
            <span>{deleting ? 'Processing...' : 'Request Account Deletion'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
