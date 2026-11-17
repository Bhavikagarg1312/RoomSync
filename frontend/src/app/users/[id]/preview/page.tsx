'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import TrustCard from '@/components/TrustCard';
import { ShieldCheck, UserCheck, Lock } from 'lucide-react';

export default function UserPublicPreviewPage() {
  const params = useParams();
  const userId = params?.id as string;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    api.getProfilePreview(userId)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return <div className="text-center py-20 text-xs text-slate-400">Loading public profile preview...</div>;
  }

  if (!data) {
    return <div className="text-center py-20 text-xs text-rose-500">Profile preview unavailable.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Banner Notice */}
      <div className="p-3 bg-brand-50 dark:bg-brand-950 border border-brand-200 dark:border-brand-900 rounded-2xl flex items-center space-x-2 text-xs text-brand-900 dark:text-brand-300">
        <Lock className="w-4 h-4 text-brand-600 flex-shrink-0" />
        <span>
          <strong>"See What Others See" Public Mode:</strong> Exact phone numbers and private identity documents are hidden. Only verified check statuses and lifestyle signals are shared.
        </span>
      </div>

      {/* Profile Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-700 text-white flex items-center justify-center font-bold text-2xl shadow-md">
            {data.full_name ? data.full_name[0] : 'U'}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{data.full_name}</h1>
            <p className="text-xs text-slate-500">
              {data.occupation_type === 'student' ? 'Student' : 'Working Professional'}
              {data.institution_name && ` • ${data.institution_name}`}
            </p>
          </div>
        </div>

        {data.bio && (
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
            "{data.bio}"
          </p>
        )}

        {/* Lifestyle Signals */}
        <div className="pt-2">
          <h3 className="font-bold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Lifestyle Compatibility Signals
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <span className="text-[10px] text-slate-400 block">Sleep Schedule</span>
              <span className="font-semibold capitalize">{data.lifestyle?.sleep_schedule?.replace('_', ' ') || 'Flexible'}</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <span className="text-[10px] text-slate-400 block">Cleanliness</span>
              <span className="font-semibold capitalize">{data.lifestyle?.cleanliness_level?.replace('_', ' ') || 'Moderate'}</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <span className="text-[10px] text-slate-400 block">Smoking Policy</span>
              <span className="font-semibold capitalize">{data.lifestyle?.smoking_policy?.replace('_', ' ') || 'Non Smoker'}</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <span className="text-[10px] text-slate-400 block">Diet Preference</span>
              <span className="font-semibold capitalize">{data.lifestyle?.food_preference?.replace('_', ' ') || 'Vegetarian'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Trust Card */}
      {data.trust_card && (
        <TrustCard trustData={data.trust_card} />
      )}
    </div>
  );
}
