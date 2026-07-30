'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export default function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const joinWorkspace = async () => {
      try {
        const { token } = await params;
        const response = await fetch(`/api/invite/${token}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.uid,
            email: user.email,
            displayName: user.displayName,
          }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to join');

        toast.success('Joined workspace!');
        router.push(`/${data.workspaceId}/my-tasks`);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Invalid invite link';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    joinWorkspace();
  }, [user, authLoading, params, router]);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="text-center animate-fade-in-up">
        {loading && !error && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--accent-primary)', borderTopColor: 'transparent' }} />
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Joining workspace...</p>
          </div>
        )}
        {error && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--color-danger-light)' }}>
              <span className="text-2xl">⚠️</span>
            </div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Unable to join</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{error}</p>
            <button
              onClick={() => router.push('/onboarding')}
              className="px-4 py-2 rounded-lg text-sm font-medium text-white"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Go to dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
