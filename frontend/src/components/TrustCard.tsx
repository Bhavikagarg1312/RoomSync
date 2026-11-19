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
        return 'bg-[#EBF3EA] text-[#2F5831] dark:bg-[#1E2E20] dark:text-[#A3D1A6] border-[#BCD4BC] dark:border-[#2F4732]';
      case 'pending':
        return 'bg-[#FAF4E6] text-[#7A5B15] dark:bg-[#2D2616] dark:text-[#E2C783] border-[#E8D4A2] dark:border-[#4A3D20]';
      case 'flagged':
        return 'bg-[#F9EDE6] text-[#8C4626] dark:bg-[#2F1E16] dark:text-[#E09875] border-[#EAC2AE] dark:border-[#4D2E20]';
      case 'rejected':
        return 'bg-[#FCECEE] text-[#8E2833] dark:bg-[#30181A] dark:text-[#ECA1A9] border-[#EFAEB6] dark:border-[#4E2429]';
      default:
        return 'bg-oat text-espresso/80 dark:bg-[#2A231E] dark:text-sandstone border-sandstone/50 dark:border-[#3D332B]';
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
    <div className="bg-warmLinen/70 dark:bg-[#221C18] rounded-card border border-sandstone/60 dark:border-[#382F2A] p-5 shadow-subtle space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-sandstone/30 dark:border-[#332A24] pb-3">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-clay" />
          <h3 className="font-display font-bold text-xl text-espresso dark:text-warmLinen tracking-tight">
            Itemised Trust Card
          </h3>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="text-xs text-espresso/60 dark:text-sandstone/70">Trust Level:</span>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
            trustData.overall_trust_level === 'Strong'
              ? 'bg-[#EBF3EA] text-[#2F5831] dark:bg-[#1E2E20] dark:text-[#A3D1A6] border border-[#BCD4BC] dark:border-[#2F4732]'
              : trustData.overall_trust_level === 'Standard'
              ? 'bg-[#E9F0F4] text-[#234B62] dark:bg-[#1A2832] dark:text-[#9EC0D6] border border-[#B9D2E2] dark:border-[#283E4E]'
              : 'bg-oat text-espresso/80 dark:bg-[#2A231E] dark:text-sandstone border border-sandstone/40'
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
              className="p-3.5 rounded-btn border border-sandstone/40 dark:border-[#322923] bg-oat/50 dark:bg-[#1A1613]/70 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-espresso dark:text-warmLinen">
                  {formatCheckName(check.check_type)}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border ${getBadgeColor(check.status)}`}>
                  {check.status.toUpperCase()}
                </span>
              </div>

              {/* Evidence Summary */}
              <p className="text-xs text-espresso/80 dark:text-sandstone leading-relaxed">
                <strong className="text-espresso dark:text-warmLinen font-semibold">Evidence:</strong> {check.evidence_summary}
              </p>

              {/* Verified Date & Method */}
              <div className="flex items-center space-x-3 text-[11px] text-espresso/60 dark:text-sandstone/60">
                <span>Method: {check.method}</span>
                {check.verified_at && (
                  <span>Verified: {new Date(check.verified_at).toLocaleDateString()}</span>
                )}
              </div>

              {/* Specific Limitation Notice */}
              <div className="bg-[#FAF4E6]/80 dark:bg-[#2D2616]/40 border border-[#E8D4A2]/70 dark:border-[#4A3D20] rounded-btn p-2 flex items-start space-x-2 text-[11px] text-[#7A5B15] dark:text-[#E2C783]">
                <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-clay" />
                <span className="leading-relaxed">
                  <strong className="font-semibold">Limitation:</strong> {check.limitations_disclaimer}
                </span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-xs text-espresso/60 dark:text-sandstone/60 py-2">No verification checks completed yet.</p>
        )}
      </div>

      {/* Platform Limitations Guarantee Footer */}
      <div className="pt-2 border-t border-sandstone/30 dark:border-[#332A24]">
        <p className="text-[11px] text-espresso/60 dark:text-sandstone/70 leading-relaxed">
          ℹ️ {trustData.limitations_notice}
        </p>
      </div>
    </div>
  );
}
