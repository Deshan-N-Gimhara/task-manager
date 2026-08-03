'use client';

import React, { useEffect, useState } from 'react';
import { use } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useTheme } from '@/contexts/ThemeContext';
import { SettingsShell } from '@/components/layout/SettingsShell';
import { Avatar } from '@/components/ui/Avatar';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { updateProfile } from 'firebase/auth';
import { Sun, Moon, Monitor, Mail, UserRound, Shield, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function AccountPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = use(params);
  const { user } = useAuth();
  const { currentMember } = useWorkspace();
  const { theme, setTheme } = useTheme();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(user?.displayName || currentMember?.displayName || '');
  }, [user?.displayName, currentMember?.displayName]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !displayName.trim()) return;

    setSaving(true);
    try {
      await updateProfile(user, { displayName: displayName.trim() });
      await updateDoc(doc(db, 'workspaces', workspaceId, 'members', user.uid), {
        displayName: displayName.trim(),
      });
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const roleLabel = currentMember?.role
    ? currentMember.role.charAt(0).toUpperCase() + currentMember.role.slice(1)
    : 'Member';

  const themeOptions = [
    { value: 'light' as const, label: 'Light', description: 'Bright and clear', Icon: Sun },
    { value: 'dark' as const, label: 'Dark', description: 'Easy on the eyes', Icon: Moon },
    { value: 'system' as const, label: 'System', description: 'Match device', Icon: Monitor },
  ];

  return (
    <SettingsShell
      workspaceId={workspaceId}
      active="account"
      title="Profile"
      description="Update how you appear to your team and customize your experience."
      breadcrumbs={[{ label: 'Account' }]}
    >
      <div className="settings-card overflow-hidden">
        <div className="profile-banner" />

        <div className="settings-card-body !pt-0">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-10 mb-6">
            <div
              className="rounded-2xl p-1 shrink-0 w-fit"
              style={{ backgroundColor: 'var(--bg-surface)', boxShadow: 'var(--shadow-md)' }}
            >
              {user && (
                <Avatar
                  userId={user.uid}
                  name={displayName || user.email || '?'}
                  color={currentMember?.avatarColor}
                  size="lg"
                  className="!w-20 !h-20 !text-xl !rounded-[14px]"
                />
              )}
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h2 className="text-xl font-bold tracking-tight truncate" style={{ color: 'var(--text-primary)' }}>
                  {displayName || user?.email || 'Your profile'}
                </h2>
                <span className="settings-role-badge accent">
                  <Shield size={11} />
                  {roleLabel}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                <Mail size={14} />
                <span className="truncate">{user?.email}</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="ui-field">
                <label className="ui-label" htmlFor="display-name">Display name</label>
                <div className="ui-input-icon">
                  <UserRound size={16} className="ui-input-leading" />
                  <input
                    id="display-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    className="ui-input"
                    required
                  />
                </div>
              </div>

              <div className="ui-field">
                <label className="ui-label" htmlFor="profile-email">Email</label>
                <div className="ui-input-icon">
                  <Mail size={16} className="ui-input-leading" />
                  <input
                    id="profile-email"
                    type="email"
                    value={user?.email || ''}
                    className="ui-input"
                    disabled
                    readOnly
                  />
                </div>
                <p className="ui-field-hint">Email cannot be changed here.</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  setDisplayName(user?.displayName || currentMember?.displayName || '')
                }
                className="ui-control ui-btn-secondary"
                disabled={saving}
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={saving || !displayName.trim()}
                className="ui-control ui-btn-primary disabled:opacity-50 min-w-[140px]"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  'Save changes'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-card-header">
          <div>
            <h2>Appearance</h2>
            <p>Choose how Waypoint looks across your workspace.</p>
          </div>
        </div>
        <div className="settings-card-body">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {themeOptions.map(({ value, label, description, Icon }) => {
              const active = theme === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTheme(value)}
                  className={`theme-option ${active ? 'active' : ''}`}
                >
                  {active && (
                    <span
                      className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: 'var(--accent-primary)', color: 'white' }}
                    >
                      <Check size={12} />
                    </span>
                  )}
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <Icon size={18} />
                  </div>
                  <div
                    className="text-sm font-semibold mb-0.5"
                    style={{ color: active ? 'var(--accent-primary)' : 'var(--text-primary)' }}
                  >
                    {label}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                    {description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </SettingsShell>
  );
}
