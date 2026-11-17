'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ShieldCheck, CheckCircle2, AlertTriangle, Lock, Eye } from 'lucide-react';

export default function SafetyCentrePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
          <ShieldAlert className="w-6 h-6 text-brand-700" />
          <span>RoomSync Safety & Scam Protection Centre</span>
        </h1>
        <p className="text-xs text-slate-500">
          Essential guidelines for visiting Delhi NCR accommodations safely and understanding verification boundaries.
        </p>
      </div>

      {/* Common Rental Scams in Delhi NCR */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Common Delhi NCR Accommodation Scams to Watch Out For
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 space-y-2">
            <strong className="text-amber-900 dark:text-amber-200 font-bold block">1. The "Advance Gate Pass / Visiting Fee" Scam</strong>
            <p className="leading-relaxed">
              Scammers claiming to be army personnel or out-of-town owners ask for ₹2,000–₹5,000 via UPI as a "gate pass" or "refundable viewing fee" before letting you see the flat.
            </p>
            <span className="text-[11px] font-semibold text-rose-600 block">Rule: Never pay any money before viewing the property in person.</span>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 space-y-2">
            <strong className="text-amber-900 dark:text-amber-200 font-bold block">2. Reused / Stolen Listing Media</strong>
            <p className="leading-relaxed">
              Fraudulent hosts copy photos from luxury interior blogs or old listings. RoomSync's perceptual image hashing screens for duplicates, but always insist on seeing the live fresh walkthrough video.
            </p>
            <span className="text-[11px] font-semibold text-rose-600 block">Rule: Always check the Fresh Video badge on the Trust Card.</span>
          </div>
        </div>
      </div>

      {/* In-Person Property Visit Checklist */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Safe Property Visit Checklist
        </h2>
        <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2.5">
          <li className="flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-brand-600 flex-shrink-0 mt-0.5" />
            <span>Visit during daylight hours and preferably bring a friend or family member along.</span>
          </li>
          <li className="flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-brand-600 flex-shrink-0 mt-0.5" />
            <span>Verify water supply, power backup, electricity meter readings, and phone signal strength inside the room.</span>
          </li>
          <li className="flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-brand-600 flex-shrink-0 mt-0.5" />
            <span>Speak with existing flatmates or neighbors to confirm typical electricity bills and society guidelines.</span>
          </li>
          <li className="flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-brand-600 flex-shrink-0 mt-0.5" />
            <span>Request to see the host's primary rental agreement or electricity bill before transferring any security deposit.</span>
          </li>
        </ul>
      </div>

      {/* Verification Limitations Disclaimer */}
      <div className="p-6 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
        <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200 font-bold text-sm">
          <ShieldCheck className="w-5 h-5 text-brand-700" />
          <span>Honest Truth: What RoomSync Verifications Can & Cannot Prove</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          No online verification check is infallible. An ID check proves a document matches a name at a given moment; it does not predict personal honesty or roommate compatibility. A fresh video challenge demonstrates recent physical access to a room; it does not verify legal title or lease ownership. RoomSync presents check-level evidence with full transparency so you can make informed choices.
        </p>
      </div>
    </div>
  );
}
