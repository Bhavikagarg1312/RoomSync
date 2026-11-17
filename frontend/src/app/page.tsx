'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, Video, MapPin, Users, ArrowRight, CheckCircle2, Lock, Eye } from 'lucide-react';

export default function HomePage() {
  const { t } = useAuth();

  const localities = [
    { name: "Saket", desc: "Select CITYWALK & Yellow Line Metro" },
    { name: "Hauz Khas", desc: "Deer Park & Social Hubs" },
    { name: "Mukherjee Nagar", desc: "Student & Coaching Hub" },
    { name: "Noida Sector 62", desc: "IT Park & Tech Corridor" },
    { name: "Gurugram Cyber Hub", desc: "Corporate Hub & Rapid Metro" },
    { name: "Laxmi Nagar", desc: "East Delhi Student Center" },
  ];

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/80 to-white dark:from-slate-900 dark:to-slate-950 py-16 sm:py-24 border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-brand-100/70 text-brand-800 dark:bg-brand-950 dark:text-brand-300 border border-brand-200 dark:border-brand-800 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-brand-600" />
            <span>Delhi NCR Accommodation Marketplace</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
            See exactly what's <span className="text-brand-700 dark:text-brand-500">verified</span>.
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Finding a flatmate or room in Delhi NCR shouldn't be a gamble. RoomSync replaces blind trust with transparent, itemised evidence: recency-checked walkthrough videos, screened media, and mutual double opt-in consent.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Link
              href="/search"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm sm:text-base shadow-md transition flex items-center justify-center space-x-2"
            >
              <span>Explore Verified Rooms</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/safety"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-200 font-semibold text-sm sm:text-base transition"
            >
              How Our Trust Model Works
            </Link>
          </div>
        </div>
      </section>

      {/* 3 Steps Explainer */}
      <section className="max-w-5xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            How RoomSync Protects Your Search
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Three simple, transparent steps built on mutual consent and privacy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950 flex items-center justify-center text-brand-700 dark:text-brand-400 font-bold">
              1
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Itemised Trust Cards</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Every profile and listing shows check-level dates, methods, and limitations. Never wonder what "verified" actually means.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950 flex items-center justify-center text-brand-700 dark:text-brand-400 font-bold">
              2
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Double Opt-In Matching</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Chat opens only after host acceptance AND seeker confirmation within 48 hours. No spam, no unwanted messages.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950 flex items-center justify-center text-brand-700 dark:text-brand-400 font-bold">
              3
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Concealed Private Data</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Exact property addresses and phone numbers stay private until voluntarily shared by mutual consent after matching.
            </p>
          </div>
        </div>
      </section>

      {/* Delhi NCR Localities */}
      <section className="max-w-5xl mx-auto px-4 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              Popular Delhi NCR Hubs
            </h2>
            <p className="text-xs text-slate-500">Student & professional clusters ready for discovery.</p>
          </div>
          <Link href="/search" className="text-xs font-bold text-brand-700 dark:text-brand-400 hover:underline">
            View All &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {localities.map((loc) => (
            <Link
              key={loc.name}
              href={`/search?locality=${encodeURIComponent(loc.name)}`}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-brand-500 dark:hover:border-brand-600 transition group"
            >
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-brand-600 group-hover:scale-110 transition" />
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">{loc.name}</h3>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">{loc.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Honest Trust Guarantee Notice */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="p-6 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200 font-bold text-sm">
            <Lock className="w-4 h-4 text-brand-700" />
            <span>Our Commitment to Transparent Verification</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            RoomSync never claims 100% security or guaranteed behavior. Fresh videos demonstrate recency of physical access, not legal ownership; phone verification confirms mobile ownership, not character. We provide itemized evidence so you can make informed decisions with clear eyes.
          </p>
        </div>
      </section>
    </div>
  );
}
