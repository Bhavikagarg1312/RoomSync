'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { ShieldCheck, Phone, KeyRound, ArrowRight, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('+919876543211'); // Default to Seeker B for quick test
  const [otp, setOtp] = useState('123456');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.requestOtp(phone);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(phone, otp);
      router.push('/seeker/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP code.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoPersona = (p: string) => {
    setPhone(p);
    setOtp('123456');
    setError(null);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950 flex items-center justify-center mx-auto text-brand-700 dark:text-brand-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Sign in to RoomSync</h1>
          <p className="text-xs text-slate-500">Evidence-based room & flatmate matching for Delhi NCR</p>
        </div>

        {/* Demo Personas Quick Picker (Development mode only) */}
        <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
          <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Development Quick-Login Personas:</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => setDemoPersona('+919876543210')}
              className={`p-2 rounded-lg border text-left transition ${
                phone === '+919876543210'
                  ? 'bg-brand-50 border-brand-500 text-brand-900 dark:bg-brand-950 dark:text-brand-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600'
              }`}
            >
              <strong>Host A (Aarav)</strong>
              <div className="text-[10px] text-slate-400">Saket 2BHK Host</div>
            </button>
            <button
              type="button"
              onClick={() => setDemoPersona('+919876543211')}
              className={`p-2 rounded-lg border text-left transition ${
                phone === '+919876543211'
                  ? 'bg-brand-50 border-brand-500 text-brand-900 dark:bg-brand-950 dark:text-brand-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600'
              }`}
            >
              <strong>Seeker B (Priya)</strong>
              <div className="text-[10px] text-slate-400">DU Student Seeker</div>
            </button>
            <button
              type="button"
              onClick={() => setDemoPersona('+919876543212')}
              className={`p-2 rounded-lg border text-left transition ${
                phone === '+919876543212'
                  ? 'bg-brand-50 border-brand-500 text-brand-900 dark:bg-brand-950 dark:text-brand-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600'
              }`}
            >
              <strong>User C (Rohan)</strong>
              <div className="text-[10px] text-slate-400">Third-Party User</div>
            </button>
            <button
              type="button"
              onClick={() => setDemoPersona('+919876543299')}
              className={`p-2 rounded-lg border text-left transition ${
                phone === '+919876543299'
                  ? 'bg-brand-50 border-brand-500 text-brand-900 dark:bg-brand-950 dark:text-brand-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600'
              }`}
            >
              <strong>Staff (Kavita)</strong>
              <div className="text-[10px] text-slate-400">Admin & Moderator</div>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-900 text-xs">
            {error}
          </div>
        )}

        {/* Form */}
        {step === 'phone' ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Mobile Number (+91 format)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+919876543210"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm transition shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{loading ? 'Sending OTP...' : 'Send Verification Code'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Enter 6-digit Code sent to {phone}
                </label>
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="text-xs text-brand-700 dark:text-brand-400 hover:underline"
                >
                  Change
                </button>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <p className="text-[11px] text-slate-400">
                In local development, use default code: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">123456</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm transition shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{loading ? 'Verifying...' : 'Verify & Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        <div className="pt-2 text-center">
          <p className="text-[11px] text-slate-400">
            By signing in, you agree to RoomSync's{' '}
            <a href="/terms" className="underline hover:text-slate-600">Terms of Use</a> and{' '}
            <a href="/privacy" className="underline hover:text-slate-600">DPDP Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
