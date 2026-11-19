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
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-warmLinen/80 dark:bg-[#201A16] border border-sandstone/60 dark:border-[#382F2A] rounded-card p-6 sm:p-8 shadow-subtle space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-btn bg-espresso dark:bg-warmLinen text-warmLinen dark:text-espresso flex items-center justify-center mx-auto shadow-subtle">
            <ShieldCheck className="w-6 h-6 text-clay dark:text-clay" />
          </div>
          <h1 className="font-display font-semibold text-3xl text-espresso dark:text-warmLinen tracking-tight">
            Sign in to RoomSync
          </h1>
          <p className="text-xs text-espresso/70 dark:text-sandstone/80">
            Evidence-based room & flatmate matching for Delhi NCR
          </p>
        </div>

        {/* Demo Personas Quick Picker (Development mode only) */}
        <div className="bg-oat/50 dark:bg-[#1A1613]/70 p-3.5 rounded-card border border-sandstone/50 dark:border-[#332A24] space-y-2">
          <div className="flex items-center space-x-1.5 text-xs font-semibold text-espresso dark:text-warmLinen">
            <Sparkles className="w-3.5 h-3.5 text-clay" />
            <span>Development Quick-Login Personas:</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => setDemoPersona('+919876543210')}
              className={`p-2 rounded-btn border text-left transition-all ${
                phone === '+919876543210'
                  ? 'bg-espresso text-warmLinen border-espresso dark:bg-warmLinen dark:text-espresso dark:border-warmLinen shadow-subtle'
                  : 'bg-warmLinen/90 dark:bg-[#25201C] border-sandstone/50 dark:border-[#382F2A] text-espresso/80 dark:text-sandstone hover:border-clay'
              }`}
            >
              <strong className="block">Host A (Aarav)</strong>
              <div className={`text-[10px] ${phone === '+919876543210' ? 'text-warmLinen/70 dark:text-espresso/70' : 'text-espresso/60 dark:text-sandstone/60'}`}>
                Saket 2BHK Host
              </div>
            </button>
            <button
              type="button"
              onClick={() => setDemoPersona('+919876543211')}
              className={`p-2 rounded-btn border text-left transition-all ${
                phone === '+919876543211'
                  ? 'bg-espresso text-warmLinen border-espresso dark:bg-warmLinen dark:text-espresso dark:border-warmLinen shadow-subtle'
                  : 'bg-warmLinen/90 dark:bg-[#25201C] border-sandstone/50 dark:border-[#382F2A] text-espresso/80 dark:text-sandstone hover:border-clay'
              }`}
            >
              <strong className="block">Seeker B (Priya)</strong>
              <div className={`text-[10px] ${phone === '+919876543211' ? 'text-warmLinen/70 dark:text-espresso/70' : 'text-espresso/60 dark:text-sandstone/60'}`}>
                DU Student Seeker
              </div>
            </button>
            <button
              type="button"
              onClick={() => setDemoPersona('+919876543212')}
              className={`p-2 rounded-btn border text-left transition-all ${
                phone === '+919876543212'
                  ? 'bg-espresso text-warmLinen border-espresso dark:bg-warmLinen dark:text-espresso dark:border-warmLinen shadow-subtle'
                  : 'bg-warmLinen/90 dark:bg-[#25201C] border-sandstone/50 dark:border-[#382F2A] text-espresso/80 dark:text-sandstone hover:border-clay'
              }`}
            >
              <strong className="block">User C (Rohan)</strong>
              <div className={`text-[10px] ${phone === '+919876543212' ? 'text-warmLinen/70 dark:text-espresso/70' : 'text-espresso/60 dark:text-sandstone/60'}`}>
                Third-Party User
              </div>
            </button>
            <button
              type="button"
              onClick={() => setDemoPersona('+919876543299')}
              className={`p-2 rounded-btn border text-left transition-all ${
                phone === '+919876543299'
                  ? 'bg-espresso text-warmLinen border-espresso dark:bg-warmLinen dark:text-espresso dark:border-warmLinen shadow-subtle'
                  : 'bg-warmLinen/90 dark:bg-[#25201C] border-sandstone/50 dark:border-[#382F2A] text-espresso/80 dark:text-sandstone hover:border-clay'
              }`}
            >
              <strong className="block">Staff (Kavita)</strong>
              <div className={`text-[10px] ${phone === '+919876543299' ? 'text-warmLinen/70 dark:text-espresso/70' : 'text-espresso/60 dark:text-sandstone/60'}`}>
                Admin & Moderator
              </div>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-btn bg-[#FCECEE] text-[#8E2833] dark:bg-[#30181A] dark:text-[#ECA1A9] border border-[#EFAEB6] dark:border-[#4E2429] text-xs">
            {error}
          </div>
        )}

        {/* Form */}
        {step === 'phone' ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone">
                Mobile Number (+91 format)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-3 text-espresso/50 dark:text-sandstone/50" />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+919876543210"
                  className="w-full pl-10 pr-4 py-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-sm focus:outline-none focus:border-clay transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-btn bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso dark:hover:bg-clay dark:hover:text-warmLinen font-medium text-sm transition-colors shadow-subtle flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{loading ? 'Sending OTP...' : 'Send Verification Code'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-espresso/80 dark:text-sandstone">
                  Enter 6-digit Code sent to {phone}
                </label>
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="text-xs text-clay hover:underline font-medium"
                >
                  Change
                </button>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3.5 top-3 text-espresso/50 dark:text-sandstone/50" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full pl-10 pr-4 py-2.5 rounded-btn border border-sandstone/60 dark:border-[#382F2A] bg-warmLinen/50 dark:bg-[#1A1613] text-espresso dark:text-warmLinen text-sm font-mono tracking-widest focus:outline-none focus:border-clay transition"
                />
              </div>
              <p className="text-[11px] text-espresso/60 dark:text-sandstone/70">
                In local development, use default code: <span className="font-mono font-bold text-espresso dark:text-warmLinen">123456</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-btn bg-espresso hover:bg-clay text-warmLinen dark:bg-warmLinen dark:text-espresso dark:hover:bg-clay dark:hover:text-warmLinen font-medium text-sm transition-colors shadow-subtle flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{loading ? 'Verifying...' : 'Verify & Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        <div className="pt-2 text-center">
          <p className="text-[11px] text-espresso/60 dark:text-sandstone/70">
            By signing in, you agree to RoomSync's{' '}
            <a href="/terms" className="underline hover:text-clay">Terms of Use</a> and{' '}
            <a href="/privacy" className="underline hover:text-clay">DPDP Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
