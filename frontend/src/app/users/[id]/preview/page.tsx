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
    return <div className="text-center py-24 text-xs text-espresso/50 dark:text-sandstone/50">Loading public profile preview...</div>;
  }

  if (!data) {
    return <div className="text-center py-24 text-xs text-[#8E2833] dark:text-[#ECA1A9]">Profile preview unavailable.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      {/* Banner Notice */}
      <div className="p-3.5 bg-oat/70 dark:bg-[#221C18] border border-sandstone/60 dark:border-[#382F2A] rounded-card flex items-center space-x-2.5 text-xs text-espresso/80 dark:text-sandstone shadow-subtle">
        <Lock className="w-4 h-4 text-clay flex-shrink-0" />
        <span className="leading-relaxed">
          <strong className="text-espresso dark:text-warmLinen font-semibold">"See What Others See" Public Mode:</strong> Exact phone numbers and private identity documents are hidden. Only verified check statuses and lifestyle signals are shared.
        </span>
      </div>

      {/* Profile Card */}
      <div className="bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 shadow-subtle space-y-4">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-card bg-espresso text-warmLinen dark:bg-warmLinen dark:text-espresso flex items-center justify-center font-display font-bold text-2xl shadow-subtle">
            {data.full_name ? data.full_name[0] : 'U'}
          </div>
          <div>
            <h1 className="font-display font-semibold text-2xl text-espresso dark:text-warmLinen tracking-tight">
              {data.full_name}
            </h1>
            <p className="text-xs text-espresso/60 dark:text-sandstone/70 mt-0.5">
              {data.occupation_type === 'student' ? 'Student' : 'Working Professional'}
              {data.institution_name && ` • ${data.institution_name}`}
            </p>
          </div>
        </div>

        {data.bio && (
          <p className="text-xs text-espresso/80 dark:text-sandstone leading-relaxed bg-oat/40 dark:bg-[#1A1613] p-3.5 rounded-btn border border-sandstone/40 dark:border-[#332A24] italic">
            "{data.bio}"
          </p>
        )}

        {/* Lifestyle Signals */}
        <div className="pt-2">
          <h3 className="font-display font-semibold text-sm text-espresso dark:text-warmLinen mb-2.5 tracking-wide">
            Lifestyle Compatibility Signals
          </h3>
          <div className="grid grid-cols-2 gap-2.5 text-xs text-espresso/80 dark:text-sandstone">
            <div className="p-2.5 rounded-btn bg-oat/50 dark:bg-[#1A1613] border border-sandstone/40 dark:border-[#332A24]">
              <span className="text-[10px] text-espresso/50 dark:text-sandstone/60 block">Sleep Schedule</span>
              <span className="font-medium capitalize text-espresso dark:text-warmLinen">{data.lifestyle?.sleep_schedule?.replace('_', ' ') || 'Flexible'}</span>
            </div>
            <div className="p-2.5 rounded-btn bg-oat/50 dark:bg-[#1A1613] border border-sandstone/40 dark:border-[#332A24]">
              <span className="text-[10px] text-espresso/50 dark:text-sandstone/60 block">Cleanliness</span>
              <span className="font-medium capitalize text-espresso dark:text-warmLinen">{data.lifestyle?.cleanliness_level?.replace('_', ' ') || 'Moderate'}</span>
            </div>
            <div className="p-2.5 rounded-btn bg-oat/50 dark:bg-[#1A1613] border border-sandstone/40 dark:border-[#332A24]">
              <span className="text-[10px] text-espresso/50 dark:text-sandstone/60 block">Smoking Policy</span>
              <span className="font-medium capitalize text-espresso dark:text-warmLinen">{data.lifestyle?.smoking_policy?.replace('_', ' ') || 'Non Smoker'}</span>
            </div>
            <div className="p-2.5 rounded-btn bg-oat/50 dark:bg-[#1A1613] border border-sandstone/40 dark:border-[#332A24]">
              <span className="text-[10px] text-espresso/50 dark:text-sandstone/60 block">Diet Preference</span>
              <span className="font-medium capitalize text-espresso dark:text-warmLinen">{data.lifestyle?.food_preference?.replace('_', ' ') || 'Vegetarian'}</span>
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
