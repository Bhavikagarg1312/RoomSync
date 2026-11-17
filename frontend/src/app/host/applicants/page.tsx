'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Check, X, Clock, ShieldCheck, UserCheck, MessageSquare, ExternalLink } from 'lucide-react';

export default function HostApplicantsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApplicants = async () => {
    try {
      const data = await api.getMyApplications();
      // Filter where user is host
      setApplications(data.filter((a: any) => a.host_id === user?.id));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchApplicants();
    }
  }, [user]);

  const handleDecision = async (id: string, action: 'accept' | 'reject') => {
    try {
      const res = await api.decideApplication(id, action);
      alert(res.message);
      await fetchApplicants();
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Applicant Queue</h1>
        <p className="text-xs text-slate-500">Review prospective flatmates, inspect Trust Cards, and make mutual decisions.</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-slate-400">Loading applicants...</div>
      ) : applications.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No applicants yet.</p>
          <p className="text-xs text-slate-400">Once seekers apply to your Delhi NCR listings, they will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-400 flex items-center justify-center font-bold">
                    {app.seeker_name ? app.seeker_name[0] : 'S'}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                      <span>{app.seeker_name || 'Seeker'}</span>
                      <Link
                        href={`/users/${app.seeker_id}/preview`}
                        className="text-xs text-brand-700 dark:text-brand-400 hover:underline inline-flex items-center space-x-0.5"
                        target="_blank"
                      >
                        <span>Trust Card</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Applied for: <strong>{app.property_title || 'Room'}</strong>
                    </p>
                  </div>
                </div>

                {/* Status indicator */}
                <div>
                  {app.status === 'pending_host_review' && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      Awaiting Your Review
                    </span>
                  )}
                  {app.status === 'host_accepted' && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                      Accepted • Waiting for Seeker 48h Confirmation
                    </span>
                  )}
                  {app.status === 'confirmed_match' && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Confirmed Match!
                    </span>
                  )}
                  {app.status === 'rejected' && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                      Declined
                    </span>
                  )}
                  {app.status === 'seeker_withdrawn' && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500">
                      Seeker Withdrawn
                    </span>
                  )}
                </div>
              </div>

              {/* Note */}
              {app.note && (
                <div className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <strong className="text-slate-700 dark:text-slate-300">Applicant note:</strong> "{app.note}"
                </div>
              )}

              {/* Action Toolbar */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-400">
                  Received on {new Date(app.created_at).toLocaleDateString()}
                </span>

                <div className="flex items-center space-x-2">
                  {app.status === 'pending_host_review' && (
                    <>
                      <button
                        onClick={() => handleDecision(app.id, 'reject')}
                        className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => handleDecision(app.id, 'accept')}
                        className="px-4 py-1.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold shadow-sm"
                      >
                        Accept Applicant
                      </button>
                    </>
                  )}

                  {app.status === 'confirmed_match' && (
                    <Link
                      href="/messages"
                      className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 flex items-center space-x-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Open Chat</span>
                    </Link>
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
