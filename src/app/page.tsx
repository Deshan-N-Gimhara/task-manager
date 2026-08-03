'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { findFirstUserWorkspaceId } from '@/lib/firestore';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const redirected = useRef(false);

  useEffect(() => {
    if (loading || redirected.current) return;

    const go = async () => {
      if (!user) {
        redirected.current = true;
        router.replace('/login');
        return;
      }

      try {
        const workspaceId = await findFirstUserWorkspaceId(user.uid);
        redirected.current = true;
        if (workspaceId) {
          router.replace(`/${workspaceId}/my-tasks`);
        } else {
          router.replace('/onboarding');
        }
      } catch {
        redirected.current = true;
        router.replace('/onboarding');
      }
    };

    void go();
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="flex flex-col items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--accent-primary)', borderTopColor: 'transparent' }} />
      </div>
    </div>
  );
}
