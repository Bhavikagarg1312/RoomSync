'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, Video, MapPin, Users, ArrowRight, CheckCircle2, Lock, Eye, Compass, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/Button';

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
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-oat/40 via-warmLinen to-warmLinen dark:from-[#231C18] dark:via-[#1A1613] dark:to-[#1A1613] py-20 sm:py-28 border-b border-sandstone/40 dark:border-[#2F2722]">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-oat/80 dark:bg-[#28211C] border border-sandstone/60 dark:border-[#3D332B] text-xs font-medium text-espresso/80 dark:text-sandstone shadow-subtle">
            <ShieldCheck className="w-4 h-4 text-clay" />
            <span className="tracking-wide">Delhi NCR Accommodation Marketplace</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-medium text-espresso dark:text-warmLinen tracking-tight leading-[1.1]">
            See exactly what's <span className="italic font-normal text-clay dark:text-[#D4A385]">verified</span>.
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-espresso/75 dark:text-sandstone leading-relaxed font-normal">
            Finding a flatmate or room in Delhi NCR shouldn't be a gamble. RoomSync replaces blind trust with transparent, itemised evidence: recency-checked walkthrough videos, screened media, and mutual double opt-in consent.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
            <Link
              href="/search"
              className="w-full sm:w-auto px-8 py-3.5 rounded-btn bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso dark:hover:bg-clay dark:hover:text-warmLinen font-medium text-sm sm:text-base shadow-subtle transition-all duration-200 flex items-center justify-center space-x-2 group"
            >
              <span>Explore Verified Rooms</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link
              href="/safety"
              className="w-full sm:w-auto px-6 py-3.5 rounded-btn bg-oat/50 dark:bg-[#25201C] border border-sandstone/60 dark:border-[#3D332B] hover:bg-oat text-espresso dark:text-warmLinen font-medium text-sm sm:text-base transition-colors"
            >
              How Our Trust Model Works
            </Link>
          </div>
        </div>
      </section>

      {/* 3 Steps Explainer */}
      <section className="max-w-5xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-display text-2xl sm:text-4xl font-semibold text-espresso dark:text-warmLinen">
            How RoomSync Protects Your Search
          </h2>
          <p className="text-sm text-espresso/60 dark:text-sandstone/80">
            Three simple, transparent steps built on mutual consent and privacy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-card border border-sandstone/50 dark:border-[#332A24] bg-oat/30 dark:bg-[#201A16] shadow-subtle space-y-3 transition hover:border-sandstone">
            <div className="w-10 h-10 rounded-btn bg-sandstone/30 dark:bg-[#2E251F] border border-sandstone/50 dark:border-[#3D332B] flex items-center justify-center text-espresso dark:text-warmLinen font-display font-bold text-lg">
              1
            </div>
            <h3 className="font-display font-semibold text-lg text-espresso dark:text-warmLinen">Itemised Trust Cards</h3>
            <p className="text-xs text-espresso/70 dark:text-sandstone/80 leading-relaxed">
              Every profile and listing shows check-level dates, methods, and limitations. Never wonder what "verified" actually means.
            </p>
          </div>

          <div className="p-6 rounded-card border border-sandstone/50 dark:border-[#332A24] bg-oat/30 dark:bg-[#201A16] shadow-subtle space-y-3 transition hover:border-sandstone">
            <div className="w-10 h-10 rounded-btn bg-sandstone/30 dark:bg-[#2E251F] border border-sandstone/50 dark:border-[#3D332B] flex items-center justify-center text-espresso dark:text-warmLinen font-display font-bold text-lg">
              2
            </div>
            <h3 className="font-display font-semibold text-lg text-espresso dark:text-warmLinen">Double Opt-In Matching</h3>
            <p className="text-xs text-espresso/70 dark:text-sandstone/80 leading-relaxed">
              Chat opens only after host acceptance AND seeker confirmation within 48 hours. No spam, no unwanted messages.
            </p>
          </div>

          <div className="p-6 rounded-card border border-sandstone/50 dark:border-[#332A24] bg-oat/30 dark:bg-[#201A16] shadow-subtle space-y-3 transition hover:border-sandstone">
            <div className="w-10 h-10 rounded-btn bg-sandstone/30 dark:bg-[#2E251F] border border-sandstone/50 dark:border-[#3D332B] flex items-center justify-center text-espresso dark:text-warmLinen font-display font-bold text-lg">
              3
            </div>
            <h3 className="font-display font-semibold text-lg text-espresso dark:text-warmLinen">Concealed Private Data</h3>
            <p className="text-xs text-espresso/70 dark:text-sandstone/80 leading-relaxed">
              Exact property addresses and phone numbers stay private until voluntarily shared by mutual consent after matching.
            </p>
          </div>
        </div>
      </section>

      {/* Delhi NCR Localities */}
      <section className="max-w-5xl mx-auto px-4 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-espresso dark:text-warmLinen">
              Popular Delhi NCR Hubs
            </h2>
            <p className="text-xs text-espresso/60 dark:text-sandstone/80 mt-0.5">Student & professional clusters ready for discovery.</p>
          </div>
          <Link href="/search" className="text-xs font-bold text-clay hover:text-espresso dark:hover:text-warmLinen transition flex items-center space-x-1">
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {localities.map((loc) => (
            <Link
              key={loc.name}
              href={`/search?locality=${encodeURIComponent(loc.name)}`}
              className="p-4 rounded-card border border-sandstone/50 dark:border-[#332A24] bg-oat/30 dark:bg-[#201A16] hover:border-clay/60 dark:hover:border-clay/60 transition group shadow-subtle"
            >
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-clay group-hover:scale-110 transition-transform" />
                <h3 className="font-display font-semibold text-base text-espresso dark:text-warmLinen">{loc.name}</h3>
              </div>
              <p className="text-[11px] text-espresso/65 dark:text-sandstone/70 mt-1.5 leading-snug">{loc.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Honest Trust Guarantee Notice */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="p-6 rounded-card bg-oat/50 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#332A24] space-y-2.5 shadow-subtle">
          <div className="flex items-center space-x-2 text-espresso dark:text-warmLinen font-semibold text-sm">
            <Lock className="w-4 h-4 text-clay" />
            <span className="font-display font-bold text-base">Our Commitment to Transparent Verification</span>
          </div>
          <p className="text-xs text-espresso/70 dark:text-sandstone/80 leading-relaxed">
            RoomSync never claims 100% security or guaranteed behavior. Fresh videos demonstrate recency of physical access, not legal ownership; phone verification confirms mobile ownership, not character. We provide itemized evidence so you can make informed decisions with clear eyes.
          </p>
        </div>
      </section>
    </div>
  );
}
