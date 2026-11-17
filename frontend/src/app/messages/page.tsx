'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { MessageSquare, ShieldCheck, MapPin, ArrowRight } from 'lucide-react';

export default function MessagesListPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      api.getConversations()
        .then(setConversations)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Match Messages</h1>
        <p className="text-xs text-slate-500">
          Private 1:1 chat is strictly unlocked only after mutual double opt-in confirmation.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-slate-400">Loading messages...</div>
      ) : conversations.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
          <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No active match conversations.</p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Once a host accepts an application and the seeker confirms within 48 hours, private chat unlocks here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {conversations.map((c) => (
            <Link
              key={c.id}
              href={`/messages/${c.id}`}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:border-brand-500 transition flex items-center justify-between group"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 flex items-center justify-center font-bold text-base">
                  {c.other_user_name ? c.other_user_name[0] : 'U'}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-brand-700 transition">
                    {c.other_user_name}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-1">
                    {c.property_title}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                    {c.last_message || 'Start chatting with your confirmed match...'}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 block mb-1">
                  {new Date(c.last_message_at || c.created_at).toLocaleDateString()}
                </span>
                <span className="inline-flex items-center space-x-1 text-xs text-brand-700 font-semibold">
                  <span>Chat</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
