'use client';

import React from 'react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6 text-xs text-slate-600 dark:text-slate-300">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Privacy Policy (DPDP Act Aligned)</h1>
      <p className="text-[11px] text-slate-400">Last updated: November 2026</p>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">1. Data Collected & Purpose</h2>
        <p className="leading-relaxed">
          We collect your mobile number for authentication, public profile details (name, bio, occupation) for flatmate discovery, and lifestyle answers for roommate compatibility calculation. We do not collect government identity card numbers in this prototype; simulated demo identity checks are used exclusively.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">2. Address & Phone Privacy Guarantee</h2>
        <p className="leading-relaxed">
          Exact property addresses and personal phone numbers are strictly concealed from public searches and unverified accounts. They are revealed only after a mutual confirmed match when voluntarily shared by the host or seeker.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">3. Rights of the Data Principal</h2>
        <p className="leading-relaxed">
          Under the Digital Personal Data Protection Act, 2023, you have the right to access your personal data, download an export of your information in JSON format, and request erasure of your account and private documents through the Privacy Settings dashboard.
        </p>
      </section>
    </div>
  );
}
