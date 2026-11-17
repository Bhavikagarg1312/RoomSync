'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { CheckCircle2, Clock, XCircle, MessageSquare, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';

export default function SeekerApplicationsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApps = async () => {
    try {
      const data = await api.getMyApplications();
      // Filter where user is seeker
      setApplications(data.filter((a: any) => a.seeker_id === user?.id));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchApps();
    }
  }, [user]);

  const handleConfirm = async (id: string) => {
    try {
      const res = await api.confirmApplication(id, 'confirm');
      alert(res.message);
      await fetchApps();
    } catch (err: any) {
      alert(err.message || 'Confirmation failed');
    }
  };

  const handleDecline = async (id: string) => {
    if (!confirm('Are you sure you want to decline this accepted offer?')) return;
    try {
      await api.confirmApplication(id, 'decline');
      await fetchApps();
    } catch (err: any) {
      alert(err.message || 'Decline failed');
    }
  };

  const handleWithdraw = async (id: string) => {
    if (!confirm('Are you sure you want to withdraw your application?')) return;
    try {
      await api.withdrawApplication(id);
      await fetchApps();
    } catch (err: any) {
      alert(err.message || 'Withdrawal failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">My Room Applications</h1>
        <p className="text-xs text-slate-500">Track application progress, review host decisions, and confirm matches.</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-slate-400">Loading your applications...</div>
      ) : applications.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No applications sent yet.</p>
          <Link
            href="/search"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-brand-700 text-white font-semibold text-xs"
          >
            <span>Explore Rooms in Delhi NCR</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                    {app.property_title || 'Room Listing'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Host: {app.host_name || 'Host'} • {app.property_locality || 'Delhi NCR'}
                  </p>
                </div>

                {/* Status Badge */}
                <div>
                  {app.status === 'pending_host_review' && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Pending Host Review (7-day window)</span>
                    </span>
                  )}
                  {app.status === 'host_accepted' && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center space-x-1 animate-pulse">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Host Accepted! Confirm within 48h</span>
                    </span>
                  )}
                  {app.status === 'confirmed_match' && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center space-x-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Confirmed Match</span>
                    </span>
                  )}
                  {app.status === 'rejected' && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                      Host Declined
                    </span>
                  )}
                  {app.status === 'seeker_withdrawn' && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                      Withdrawn by You
                    </span>
                  )}
                  {app.status === 'expired' && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500">
                      Expired
                    </span>
                  )}
                </div>
              </div>

              {/* Note */}
              {app.note && (
                <div className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  <strong className="text-slate-700 dark:text-slate-300">Your introductory note:</strong> {app.note}
                </div>
              )}

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-[11px] text-slate-400">
                  Applied on {new Date(app.created_at).toLocaleDateString()}
                </span>

                <div className="flex items-center space-x-2">
                  {/* If Host Accepted: show Confirm & Decline buttons */}
                  {app.status === 'host_accepted' && (
                    <>
                      <button
                        onClick={() => handleDecline(app.id)}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => handleConfirm(app.id)}
                        className="px-4 py-1.5 rounded-xl bg-brand-700 text-white text-xs font-bold hover:bg-brand-800 shadow-sm flex items-center space-x-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Confirm Match (Double Opt-In)</span>
                      </button>
                    </>
                  )}

                  {/* If Confirmed Match: unlock chat */}
                  {app.status === 'confirmed_match' && (
                    <Link
                      href="/messages"
                      className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shadow-sm flex items-center space-x-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Open Match Chat</span>
                    </Link>
                  )}

                  {/* If pending: can withdraw */}
                  {app.status === 'pending_host_review' && (
                    <button
                      onClick={() => handleWithdraw(app.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
