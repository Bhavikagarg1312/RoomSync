'use client';

import React from 'react';

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6 text-xs text-slate-600 dark:text-slate-300">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Terms of Use</h1>
      <p className="text-[11px] text-slate-400">Last updated: November 2026</p>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">1. Nature of the Platform</h2>
        <p className="leading-relaxed">
          RoomSync is a discovery, trust-evidence, and mutual matching platform for accommodations in Delhi NCR. RoomSync is not a real estate agency, landlord, or escrow agent. A confirmed match does not constitute a legal tenancy agreement or financial commitment.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">2. Verification Disclaimers</h2>
        <p className="leading-relaxed">
          All verifications (including phone OTP, demo identity provider, affiliation checks, and fresh walkthrough video challenges) reflect individual evidence at the specific date recorded. RoomSync expressly disclaims any warranty of complete safety, property title, or personal conduct.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">3. Prohibited Conduct</h2>
        <p className="leading-relaxed">
          Users agree not to demand advance booking money or "gate pass" deposits prior to in-person viewing, upload duplicate or stolen media, misrepresent identity or property characteristics, or engage in abusive communication. Violations will result in listing rejection and account suspension with written cause.
        </p>
      </section>
    </div>
  );
}
