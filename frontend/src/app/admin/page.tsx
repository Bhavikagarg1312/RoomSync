'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  ShieldAlert,
  ShieldCheck,
  Check,
  X,
  AlertTriangle,
  History,
  FileText,
  UserX,
  Clock
} from 'lucide-react';

export default function AdminModerationPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<any>(null);
  const [cases, setCases] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Decision Modal
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [decisionAction, setDecisionAction] = useState('approve');
  const [decisionNotes, setDecisionNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchAdminData = async () => {
    try {
      const [metricsData, casesData, logsData] = await Promise.all([
        api.getAdminDashboard(),
        api.getAdminCases('all'),
        api.getAuditLogs()
      ]);
      setMetrics(metricsData.metrics);
      setCases(casesData);
      setAuditLogs(logsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDecide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase || !decisionNotes.trim()) return;
    setSubmitting(true);
    try {
      await api.decideAdminCase(selectedCase.id, decisionAction, decisionNotes.trim());
      alert(`Case ${decisionAction}d with audit entry recorded.`);
      setSelectedCase(null);
      setDecisionNotes('');
      await fetchAdminData();
    } catch (err: any) {
      alert(err.message || 'Decision failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
            <ShieldCheck className="w-6 h-6 text-brand-700" />
            <span>RoomSync Staff Moderation & Auditing</span>
          </h1>
          <p className="text-xs text-slate-500">
            Adverse moderation decisions require mandatory written justifications and are logged to the immutable audit trail.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      {metrics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
            <span className="text-xs text-slate-400">Total Users</span>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{metrics.total_users}</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
            <span className="text-xs text-slate-400">Active Listings</span>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{metrics.total_listings}</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
            <span className="text-xs text-slate-400">Confirmed Matches</span>
            <div className="text-2xl font-extrabold text-emerald-600">{metrics.total_matches}</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
            <span className="text-xs text-slate-400">Pending Reviews</span>
            <div className="text-2xl font-extrabold text-amber-600">{metrics.pending_moderation_cases}</div>
          </div>
        </div>
      )}

      {/* Review Queue */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Staff Review Queue</h2>

        {cases.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            No moderation cases in queue.
          </div>
        ) : (
          <div className="space-y-3">
            {cases.map((c) => (
              <div
                key={c.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {c.case_type}
                    </span>
                    <span className="text-xs text-slate-400">
                      Target ID: <span className="font-mono text-slate-600 dark:text-slate-300">{c.target_id.slice(0, 8)}...</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Status: <strong className="uppercase">{c.status}</strong>
                    {c.decision_notes && <span> • Reason: "{c.decision_notes}"</span>}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setSelectedCase(c);
                      setDecisionAction('approve');
                      setDecisionNotes('All documents and media meet RoomSync verification standards.');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm flex items-center space-x-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedCase(c);
                      setDecisionAction('reject');
                      setDecisionNotes('');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-sm flex items-center space-x-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Immutable Audit Trail */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
          <History className="w-5 h-5 text-slate-500" />
          <span>System Audit Trail (Append-Only Log)</span>
        </h2>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Actor</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Resource</th>
                  <th className="p-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-3 font-mono text-slate-400">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="p-3 font-mono text-slate-700 dark:text-slate-300">
                      {log.actor_id.slice(0, 8)}...
                    </td>
                    <td className="p-3 font-bold text-brand-700 dark:text-brand-400">
                      {log.action}
                    </td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">
                      {log.resource_type}: <span className="font-mono">{log.resource_id.slice(0, 8)}</span>
                    </td>
                    <td className="p-3 text-slate-500">
                      {JSON.stringify(log.details)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Decision Modal */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Record Moderation Decision: <span className="uppercase text-brand-700">{decisionAction}</span>
            </h3>
            <p className="text-xs text-slate-500">
              Strict Invariant: Every moderation decision requires a clear written justification for audit records.
            </p>

            <form onSubmit={handleDecide} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Action Type</label>
                <select
                  value={decisionAction}
                  onChange={(e) => setDecisionAction(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  <option value="approve">Approve</option>
                  <option value="reject">Reject</option>
                  <option value="suspend">Suspend User</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Written Justification (Mandatory)
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  placeholder="Explain why this decision is being made..."
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setSelectedCase(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-brand-700 text-white text-xs font-bold hover:bg-brand-800 disabled:opacity-50"
                >
                  {submitting ? 'Recording...' : 'Commit Decision to Audit Log'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
