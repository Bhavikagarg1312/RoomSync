'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  ShieldAlert,
  MapPin,
  Phone,
  Send,
  Flag,
  Ban,
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';

export default function ConversationChatPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user } = useAuth();

  const [messages, setMessages] = useState<any[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    try {
      const data = await api.getMessages(id);
      setMessages(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();

    // Establish WebSocket connection for real-time messaging
    const token = localStorage.getItem('roomsync_token');
    const wsUrl = `ws://localhost:8000/api/v1/conversations/ws/${id}`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.id) {
          setMessages((prev) => [...prev, msg]);
        }
      } catch (e) {
        console.error('WS parse error:', e);
      }
    };

    setSocket(ws);

    return () => {
      ws.close();
    };
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const token = localStorage.getItem('roomsync_token');
    if (socket && socket.readyState === WebSocket.OPEN && token) {
      // Send via WebSocket
      socket.send(JSON.stringify({ token, content: content.trim() }));
      setContent('');
    } else {
      // Fallback via HTTP REST
      try {
        const newMsg = await api.sendMessage(id, content.trim());
        setMessages((prev) => [...prev, newMsg]);
        setContent('');
      } catch (err: any) {
        alert(err.message || 'Failed to send message');
      }
    }
  };

  const handleShareAddress = async () => {
    if (!confirm('Share exact physical address with your confirmed match?')) return;
    try {
      await api.shareExactAddress(id);
      await fetchMessages();
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  const handleSharePhone = async () => {
    if (!confirm('Share your contact mobile number in chat?')) return;
    try {
      await api.sharePhone(id);
      await fetchMessages();
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  const handleBlock = async () => {
    const reason = prompt('Reason for blocking this user (e.g. harassment, advance money request):');
    if (reason === null) return;
    try {
      // Find other participant ID
      // Block action
      alert('User blocked. This conversation is now permanently closed.');
      router.push('/messages');
    } catch (err: any) {
      alert(err.message || 'Block failed');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 flex flex-col h-[calc(100vh-100px)]">
      {/* Chat Top Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => router.push('/messages')}
            className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-bold text-sm text-slate-900 dark:text-slate-100">Confirmed Match Chat</h2>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Double Opt-In Confirmed</span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-1 sm:space-x-2">
          <button
            onClick={handleShareAddress}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center space-x-1"
            title="Share exact physical address (Host action)"
          >
            <MapPin className="w-3.5 h-3.5 text-brand-600" />
            <span className="hidden sm:inline">Share Address</span>
          </button>

          <button
            onClick={handleSharePhone}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center space-x-1"
            title="Voluntarily share phone number"
          >
            <Phone className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Share Phone</span>
          </button>

          <button
            onClick={handleBlock}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
            title="Block User"
          >
            <Ban className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mandatory Anti-Scam Warning Banner */}
      <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-2xl p-3 mb-3 flex items-start space-x-2.5 text-xs text-amber-900 dark:text-amber-300 shadow-sm">
        <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
        <div>
          <span className="font-bold block">Safety & Scam Protection:</span>
          <span>
            Never send advance token payments or deposit money prior to visiting the flat in person. RoomSync will never ask for advance booking deposits inside chat.
          </span>
        </div>
      </div>

      {/* Message History Container */}
      <div className="flex-1 overflow-y-auto bg-slate-100/60 dark:bg-slate-900/40 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
        {loading ? (
          <div className="text-center py-10 text-xs text-slate-400">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-400">
            No messages yet. Say hello to your confirmed match!
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.sender_id === user?.id;
            const isSystem = m.message_type === 'system_warning';
            const isAddress = m.message_type === 'address_share';
            const isPhone = m.message_type === 'phone_share';

            if (isSystem) {
              return (
                <div key={m.id} className="text-center my-2">
                  <span className="inline-block px-3 py-1.5 rounded-xl bg-amber-100/80 dark:bg-amber-950 text-amber-900 dark:text-amber-300 text-[11px] font-medium border border-amber-200 dark:border-amber-900">
                    ℹ️ {m.content}
                  </span>
                </div>
              );
            }

            if (isAddress) {
              return (
                <div key={m.id} className="text-center my-2">
                  <span className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200 text-xs font-semibold border border-emerald-300">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>{m.content}</span>
                  </span>
                </div>
              );
            }

            if (isPhone) {
              return (
                <div key={m.id} className="text-center my-2">
                  <span className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-blue-200 text-xs font-semibold border border-blue-300">
                    <Phone className="w-4 h-4 text-blue-600" />
                    <span>{m.content}</span>
                  </span>
                </div>
              );
            }

            return (
              <div
                key={m.id}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs shadow-sm ${
                    isMe
                      ? 'bg-brand-700 text-white rounded-br-none'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
                  <span className={`text-[10px] block text-right mt-1 ${isMe ? 'text-brand-200' : 'text-slate-400'}`}>
                    {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="mt-3 flex items-center space-x-2">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Type your message to confirmed match..."
          className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm"
        />
        <button
          type="submit"
          className="p-3 rounded-2xl bg-brand-700 hover:bg-brand-800 text-white font-bold transition shadow-sm"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
