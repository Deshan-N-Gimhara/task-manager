'use client';

import React, { useEffect, useState } from 'react';
import { use } from 'react';
import Link from 'next/link';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { updateWorkspace } from '@/lib/firestore';
import { SettingsShell } from '@/components/layout/SettingsShell';
import { Building2, Crown, Layers } from 'lucide-react';
import { toast } from 'sonner';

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
    <SettingsShell
      workspaceId={workspaceId}
      active="general"
      title="General"
      description="Manage workspace identity, plan overview, and core preferences."
      breadcrumbs={[{ label: 'Settings' }]}
    >
      <div className="settings-stats">
        <div className="settings-stat">
          <div className="settings-stat-icon">
            <Building2 size={18} />
          </div>
          <div className="min-w-0">
            <span className="settings-stat-label">Workspace</span>
            <div className="settings-stat-value truncate">{currentWorkspace?.name || '—'}</div>
          </div>
        </div>
        <div className="settings-stat">
          <div className="settings-stat-icon">
            <Crown size={18} />
          </div>
          <div className="min-w-0">
            <span className="settings-stat-label">Plan</span>
            <div className="settings-stat-value truncate">{currentWorkspace?.planTier || 'Starter'}</div>
          </div>
        </div>
        <div className="settings-stat">
          <div className="settings-stat-icon">
            <Layers size={18} />
          </div>
          <div className="min-w-0">
            <span className="settings-stat-label">Members</span>
            <div className="settings-stat-value truncate">{members.length}</div>
          </div>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-card-header">
          <div>
            <h2>Workspace details</h2>
            <p>Update the name your team sees across Waypoint.</p>
          </div>
        </div>
        <div className="settings-card-body">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="ui-field">
              <label className="ui-label" htmlFor="workspace-name">Workspace name</label>
              <input
                id="workspace-name"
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
                <div className="settings-plan-pill flex-1">
                  <Crown size={15} style={{ color: 'var(--accent-primary)' }} />
                  {currentWorkspace?.planTier || 'Starter'}
                </div>
                <Link href={`/${workspaceId}/billing`} className="ui-control ui-btn-secondary">
                  Manage billing
                </Link>
              </div>
            </div>

            {canEdit ? (
              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={saving || !name.trim()}
                  className="ui-control ui-btn-primary disabled:opacity-50 min-w-[140px]"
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
    </SettingsShell>
  );
}
