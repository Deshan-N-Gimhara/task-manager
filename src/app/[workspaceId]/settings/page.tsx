'use client';

import React, { useEffect, useState } from 'react';
import { use } from 'react';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { updateWorkspace } from '@/lib/firestore';
import { TopBar } from '@/components/layout/TopBar';
import { SettingsNav } from '@/components/layout/SettingsNav';
import { Building2, Crown, Layers } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

export default function SettingsPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = use(params);
  const { currentWorkspace, userRole, members } = useWorkspace();
  const [name, setName] = useState(currentWorkspace?.name || '');
  const [saving, setSaving] = useState(false);

  const canEdit = userRole === 'owner' || userRole === 'admin';

  useEffect(() => {
    setName(currentWorkspace?.name || '');
  }, [currentWorkspace?.name]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await updateWorkspace(workspaceId, { name: name.trim() } as { name: string });
      toast.success('Workspace updated!');
    } catch {
      toast.error('Failed to update workspace');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <TopBar breadcrumbs={[{ label: 'Settings' }]} />

      <div className="settings-page">
        <div className="settings-wrap">
          <div className="settings-hero">
            <h1>Workspace settings</h1>
            <p>Configure your workspace details, membership, and plan preferences.</p>
          </div>

          <div className="settings-layout">
            <SettingsNav workspaceId={workspaceId} active="general" />

            <div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                <div className="settings-stat">
                  <div className="settings-stat-icon">
                    <Building2 size={18} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
                      Workspace
                    </div>
                    <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      {currentWorkspace?.name || '—'}
                    </div>
                  </div>
                </div>
                <div className="settings-stat">
                  <div className="settings-stat-icon">
                    <Crown size={18} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
                      Plan
                    </div>
                    <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      {currentWorkspace?.planTier || 'Starter'}
                    </div>
                  </div>
                </div>
                <div className="settings-stat">
                  <div className="settings-stat-icon">
                    <Layers size={18} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
                      Members
                    </div>
                    <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      {members.length}
                    </div>
                  </div>
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div>
                    <h2>General</h2>
                    <p>Update the basics for this workspace.</p>
                  </div>
                </div>
                <div className="settings-card-body">
                  <form onSubmit={handleSave} className="space-y-5">
                    <div className="ui-field">
                      <label className="ui-label">Workspace name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={!canEdit}
                        className="ui-input"
                        placeholder="Workspace name"
                      />
                    </div>

                    <div className="ui-field">
                      <label className="ui-label">Current plan</label>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <div
                          className="ui-input flex items-center flex-1"
                          style={{
                            backgroundColor: 'var(--bg-primary)',
                            color: 'var(--text-secondary)',
                            cursor: 'default',
                          }}
                        >
                          {currentWorkspace?.planTier || 'Starter'}
                        </div>
                        <Link
                          href={`/${workspaceId}/billing`}
                          className="ui-control ui-btn-secondary"
                        >
                          Manage billing
                        </Link>
                      </div>
                    </div>

                    {canEdit ? (
                      <div className="flex justify-end pt-1">
                        <button
                          type="submit"
                          disabled={saving || !name.trim()}
                          className="ui-control ui-btn-primary disabled:opacity-50 min-w-[132px]"
                        >
                          {saving ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            'Save changes'
                          )}
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                        Only owners and admins can edit workspace settings.
                      </p>
                    )}
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
