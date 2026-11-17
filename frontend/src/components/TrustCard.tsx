'use client';

import React from 'react';
import { Shield, ShieldCheck, AlertTriangle, CheckCircle2, Clock, Info } from 'lucide-react';

interface VerificationCheck {
  id: string;
  check_type: string;
  status: string;
  method: string;
  evidence_summary: string;
  limitations_disclaimer: string;
  verified_at?: string;
}

interface TrustCardProps {
  trustData: {
    target_id: string;
    target_type: string;
    overall_trust_level: string;
    checks: VerificationCheck[];
    limitations_notice: string;
  };
}

export default function TrustCard({ trustData }: TrustCardProps) {
  const getBadgeColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'passed':
      case 'verified':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
      case 'pending':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      case 'flagged':
        return 'bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400 border-orange-200 dark:border-orange-800';
      case 'rejected':
        return 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border-rose-200 dark:border-rose-800';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  const formatCheckName = (type: string) => {
    switch (type) {
      case 'phone_otp': return 'Phone Number Ownership';
      case 'demo_id': return 'Identity Verification (Demo)';
      case 'college_affiliation': return 'University / College Affiliation';
      case 'company_affiliation': return 'Employer / Company Affiliation';
      case 'fresh_video': return 'Fresh Walkthrough Video Challenge';
      case 'ownership_proof': return 'Ownership / Leasehold Documentation';
      default: return type.replace('_', ' ').toUpperCase();
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-6 h-6 text-brand-700 dark:text-brand-500" />
          <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100">Itemised Trust Card</h3>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="text-xs text-slate-500">Trust Level:</span>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
            trustData.overall_trust_level === 'Strong' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
            trustData.overall_trust_level === 'Standard' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' :
            'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
          }`}>
            {trustData.overall_trust_level}
          </span>
        </div>
      </div>

      {/* Itemised Check Cards */}
      <div className="space-y-3">
        {trustData.checks && trustData.checks.length > 0 ? (
          trustData.checks.map((check) => (
            <div
              key={check.id}
              className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/40 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                  {formatCheckName(check.check_type)}
                </span>
                <span className={`px-2 py-0.5 rounded-md text-xs font-medium border ${getBadgeColor(check.status)}`}>
                  {check.status.toUpperCase()}
                </span>
              </div>

              {/* Evidence Summary */}
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-300">Evidence:</strong> {check.evidence_summary}
              </p>

              {/* Verified Date & Method */}
              <div className="flex items-center space-x-3 text-[11px] text-slate-400">
                <span>Method: {check.method}</span>
                {check.verified_at && (
                  <span>Verified: {new Date(check.verified_at).toLocaleDateString()}</span>
                )}
              </div>

              {/* Specific Limitation Notice */}
              <div className="bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/50 dark:border-amber-900/50 rounded-lg p-2 flex items-start space-x-2 text-[11px] text-amber-900 dark:text-amber-300">
                <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  <strong>Limitation:</strong> {check.limitations_disclaimer}
                </span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-xs text-slate-500 py-2">No verification checks completed yet.</p>
        )}
      </div>

      {/* Platform Limitations Guarantee Footer */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          ℹ️ {trustData.limitations_notice}
        </p>
      </div>
    </div>
  );
}
