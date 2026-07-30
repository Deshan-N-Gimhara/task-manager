'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { createWorkspace } from '@/lib/firestore';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Plus, Link as LinkIcon, ArrowRight, Layers } from 'lucide-react';
import { toast } from 'sonner';

export default function OnboardingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose');
  const [workspaceName, setWorkspaceName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  // Check if user already has workspaces
  useEffect(() => {
    if (!user) return;

    const checkWorkspaces = async () => {
      try {
        const wsSnap = await getDocs(collection(db, 'workspaces'));
        for (const wsDoc of wsSnap.docs) {
          const membersSnap = await getDocs(
            collection(db, 'workspaces', wsDoc.id, 'members')
          );
          const isMember = membersSnap.docs.some((d) => d.id === user.uid);
          if (isMember) {
            router.push(`/${wsDoc.id}/my-tasks`);
            return;
          }
        }
      } catch {
        // User has no workspaces, stay on onboarding
      }
    };

    checkWorkspaces();
  }, [user, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--accent-primary)', borderTopColor: 'transparent' }} />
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
      // Extract token from URL or plain code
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

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="w-full max-w-lg animate-fade-in-up">
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-10 justify-center">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-primary)' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Waypoint</span>
        </div>

        {mode === 'choose' && (
          <>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                Welcome, {user.displayName || 'there'}!
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                How would you like to get started?
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => setMode('create')}
                className="group p-6 rounded-2xl border text-left transition-all duration-200 hover:shadow-lg"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-default)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-colors"
                  style={{ backgroundColor: 'var(--accent-primary-light)' }}
                >
                  <Plus size={22} style={{ color: 'var(--accent-primary)' }} />
                </div>
                <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Create a workspace
                </h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Set up a new workspace for your team or personal use.
                </p>
              </button>

              <button
                onClick={() => setMode('join')}
                className="group p-6 rounded-2xl border text-left transition-all duration-200 hover:shadow-lg"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-default)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-colors"
                  style={{ backgroundColor: 'var(--accent-primary-light)' }}
                >
                  <LinkIcon size={22} style={{ color: 'var(--accent-primary)' }} />
                </div>
                <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Join a workspace
                </h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Use an invite link to join an existing workspace.
                </p>
              </button>
            </div>
          </>
        )}

        {mode === 'create' && (
          <div
            className="rounded-2xl border p-8"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-xl)' }}
          >
            <button
              onClick={() => setMode('choose')}
              className="text-sm mb-6 hover:underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              ← Back
            </button>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5" style={{ backgroundColor: 'var(--accent-primary-light)' }}>
              <Layers size={22} style={{ color: 'var(--accent-primary)' }} />
            </div>
            <h2 className="text-xl font-bold mb-1.5 tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Create your workspace
            </h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              Give your workspace a name. You can change this later.
            </p>

            <form onSubmit={handleCreateWorkspace} className="space-y-5">
              <div className="ui-field">
                <label className="ui-label">Workspace name</label>
                <input
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="e.g., My Team, Acme Corp"
                  className="ui-input"
                  autoFocus
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || !workspaceName.trim()}
                className="w-full ui-control ui-btn-primary !min-h-11 disabled:opacity-50"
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
          <div
            className="rounded-2xl border p-8"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-xl)' }}
          >
            <button
              onClick={() => setMode('choose')}
              className="text-sm mb-6 hover:underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              ← Back
            </button>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5" style={{ backgroundColor: 'var(--accent-primary-light)' }}>
              <LinkIcon size={22} style={{ color: 'var(--accent-primary)' }} />
            </div>
            <h2 className="text-xl font-bold mb-1.5 tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Join a workspace
            </h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              Paste the invite link or code you received.
            </p>

            <form onSubmit={handleJoinWorkspace} className="space-y-5">
              <div className="ui-field">
                <label className="ui-label">Invite link or code</label>
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="Paste your invite link here..."
                  className="ui-input"
                  autoFocus
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || !inviteCode.trim()}
                className="w-full ui-control ui-btn-primary !min-h-11 disabled:opacity-50"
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
