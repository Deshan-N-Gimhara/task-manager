'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function SignupPage() {
  const { user, loading: authLoading, signUp, signInWithGoogle } = useAuth();
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.push('/onboarding');
    }
  }, [user, authLoading, router]);

  if (authLoading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--accent-primary)', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !displayName) return;

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password, displayName);
      toast.success('Account created!');
      router.push('/onboarding');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create account';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
      toast.success('Welcome!');
      router.push('/onboarding');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to sign in with Google';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(145deg, #0F172A 0%, #1E3A8A 48%, #2563EB 100%)',
          }}
        />
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-32 right-24 w-80 h-80 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.3), transparent)' }} />
          <div className="absolute bottom-20 left-20 w-64 h-64 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.18), transparent)' }} />
        </div>
        <div className="relative z-10 text-white text-center px-12 animate-fade-in-up">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-3xl font-bold tracking-tight">Waypoint</span>
          </div>
          <h1 className="text-4xl font-bold mb-4 leading-tight tracking-tight">
            Start building<br />something great.
          </h1>
          <p className="text-lg text-white/75 max-w-md mx-auto leading-relaxed">
            Join teams that use Waypoint to plan, track, and deliver their best work.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md animate-fade-in-up">
          <div className="lg:hidden flex items-center gap-2.5 mb-10 justify-center">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-primary)' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Waypoint</span>
          </div>

          <div
            className="rounded-2xl border p-8"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
              boxShadow: 'var(--shadow-xl)',
            }}
          >
            <h2 className="text-2xl font-bold mb-1.5 tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Create your account
            </h2>
            <p className="text-sm mb-7" style={{ color: 'var(--text-secondary)' }}>
              Get started with Waypoint for free
            </p>

            <button
              onClick={handleGoogle}
              disabled={loading}
              className="w-full ui-control ui-btn-secondary !min-h-11 mb-6"
            >
              <svg width="18" height="18" viewBox="0 0 18 18">
                <path fill="#4285F4" d="M16.51 8H8.98v3h4.27c-.18 1-.74 1.48-1.6 1.95l2.37 1.83c1.55-1.42 2.49-3.56 2.49-5.78 0-.57-.08-1.05-.18-1.54L16.51 8z"/>
                <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.37-1.83c-.72.47-1.63.77-2.93.77-2.25 0-4.16-1.52-4.84-3.57l-2.44 1.89C3.24 15.09 5.88 17 8.98 17z"/>
                <path fill="#FBBC05" d="M4.14 10.43c-.18-.54-.28-1.11-.28-1.7 0-.59.1-1.16.28-1.7L1.7 5.14C.97 6.55.55 8.16.55 9.87c0 1.71.42 3.32 1.15 4.73l2.44-1.89z"/>
                <path fill="#EA4335" d="M8.98 3.58c1.32 0 2.29.5 3.05 1.21l2.19-2.19C12.94 1.05 11.14 0 8.98 0 5.88 0 3.24 1.91 1.7 4.68l2.44 1.89c.68-2.05 2.59-3.57 4.84-3.57z"/>
              </svg>
              Continue with Google
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border-default)' }} />
              <span className="text-xs font-medium px-2" style={{ color: 'var(--text-tertiary)' }}>OR</span>
              <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border-default)' }} />
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="ui-field">
                <label className="ui-label">Full name</label>
                <div className="ui-input-icon">
                  <User size={16} className="ui-input-leading" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="John Doe"
                    className="ui-input"
                    required
                  />
                </div>
              </div>

              <div className="ui-field">
                <label className="ui-label">Email address</label>
                <div className="ui-input-icon">
                  <Mail size={16} className="ui-input-leading" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="ui-input"
                    required
                  />
                </div>
              </div>

              <div className="ui-field">
                <label className="ui-label">Password</label>
                <div className="ui-input-icon has-trailing">
                  <Lock size={16} className="ui-input-leading" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="ui-input"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="ui-input-trailing"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full ui-control ui-btn-primary !min-h-11 disabled:opacity-50 mt-1"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Create account
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          </div>

          <p className="text-sm text-center mt-6" style={{ color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link href="/login" className="font-semibold hover:underline" style={{ color: 'var(--accent-primary)' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
