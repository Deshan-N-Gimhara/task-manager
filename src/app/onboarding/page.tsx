'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { useAuth } from '@/contexts/AuthContext';
import { createWorkspace, findFirstUserWorkspaceId } from '@/lib/firestore';
import { Avatar } from '@/components/ui/Avatar';
import {
  Plus,
  Link as LinkIcon,
  ArrowRight,
  ArrowLeft,
  Layers,
} from 'lucide-react';
import { toast } from 'sonner';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-auth',
});

function WaypointMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </svg>
  );
}

export default function OnboardingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose');
  const [workspaceName, setWorkspaceName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;

    const checkWorkspaces = async () => {
      try {
        const workspaceId = await findFirstUserWorkspaceId(user.uid);
        if (workspaceId) {
          router.push(`/${workspaceId}/my-tasks`);
        }
      } catch {
        // Stay on onboarding
      }
    };

    checkWorkspaces();
  }, [user, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div
          className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: 'var(--accent-primary)', borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceName.trim()) return;

    setLoading(true);
    try {
      const wsId = await createWorkspace(
        user.uid,
        user.email || '',
        user.displayName || '',
        workspaceName.trim()
      );
      toast.success('Workspace created!');
      router.push(`/${wsId}/my-tasks`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create workspace';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;

    setLoading(true);
    try {
      let token = inviteCode.trim();
      if (token.includes('/invite/')) {
        token = token.split('/invite/').pop() || token;
      }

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
      if (!response.ok) throw new Error(data.error || 'Failed to join workspace');

      toast.success('Joined workspace!');
      router.push(`/${data.workspaceId}/my-tasks`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Invalid invite link';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const firstName = user.displayName?.split(' ')[0] || 'there';

  return (
    <div className={`onboard-page ${jakarta.variable}`}>
      <div className="onboard-shell">
        <div className="onboard-brand">
          <span className="onboard-brand-mark">
            <WaypointMark />
          </span>
          <h1 className="onboard-brand-name">Waypoint</h1>
          <p className="onboard-brand-sub">
            Set up your workspace and start organizing work with clarity.
          </p>
          <div className="onboard-user">
            <Avatar
              userId={user.uid}
              name={user.displayName || user.email || '?'}
              size="sm"
            />
            Signed in as {user.displayName || user.email}
          </div>
        </div>

        {mode === 'choose' && (
          <div className="onboard-panel">
            <div className="onboard-panel-head">
              <h2>Welcome, {firstName}</h2>
              <p>Choose how you want to get started.</p>
            </div>

            <div className="onboard-choices">
              <button type="button" onClick={() => setMode('create')} className="onboard-choice">
                <span className="onboard-choice-icon">
                  <Plus size={20} />
                </span>
                <h3>Create a workspace</h3>
                <p>Start fresh with a workspace for your team or personal projects.</p>
                <span className="onboard-choice-cta">
                  Continue
                  <ArrowRight size={14} />
                </span>
              </button>

              <button type="button" onClick={() => setMode('join')} className="onboard-choice">
                <span className="onboard-choice-icon">
                  <LinkIcon size={20} />
                </span>
                <h3>Join a workspace</h3>
                <p>Use an invite link to collaborate with an existing team.</p>
                <span className="onboard-choice-cta">
                  Continue
                  <ArrowRight size={14} />
                </span>
              </button>
            </div>
          </div>
        )}

        {mode === 'create' && (
          <div className="onboard-panel onboard-form-card">
            <button type="button" onClick={() => setMode('choose')} className="onboard-back">
              <ArrowLeft size={14} />
              Back
            </button>
            <div className="onboard-form-icon">
              <Layers size={22} />
            </div>
            <h2>Create your workspace</h2>
            <p>Give it a clear name. You can rename it anytime from settings.</p>

            <form onSubmit={handleCreateWorkspace} className="onboard-form">
              <div className="ui-field">
                <label className="ui-label" htmlFor="workspace-name">Workspace name</label>
                <input
                  id="workspace-name"
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="e.g. Acme Product, Personal"
                  className="ui-input"
                  autoFocus
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || !workspaceName.trim()}
                className="ui-control ui-btn-primary onboard-submit disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Create workspace
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {mode === 'join' && (
          <div className="onboard-panel onboard-form-card">
            <button type="button" onClick={() => setMode('choose')} className="onboard-back">
              <ArrowLeft size={14} />
              Back
            </button>
            <div className="onboard-form-icon">
              <LinkIcon size={22} />
            </div>
            <h2>Join a workspace</h2>
            <p>Paste the invite link or code your teammate shared with you.</p>

            <form onSubmit={handleJoinWorkspace} className="onboard-form">
              <div className="ui-field">
                <label className="ui-label" htmlFor="invite-code">Invite link or code</label>
                <input
                  id="invite-code"
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="Paste invite link here"
                  className="ui-input"
                  autoFocus
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || !inviteCode.trim()}
                className="ui-control ui-btn-primary onboard-submit disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Join workspace
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
