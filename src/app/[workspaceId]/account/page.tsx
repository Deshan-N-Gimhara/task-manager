'use client';

import React, { useEffect, useState } from 'react';
import { use } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useTheme } from '@/contexts/ThemeContext';
import { TopBar } from '@/components/layout/TopBar';
import { SettingsNav } from '@/components/layout/SettingsNav';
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
    <>
      <TopBar breadcrumbs={[{ label: 'Account' }]} />

      <div className="settings-page">
        <div className="settings-wrap">
          <div className="settings-hero">
            <h1>Edit profile</h1>
            <p>Update how you appear to your team and customize your workspace experience.</p>
          </div>

          <div className="settings-layout">
            <SettingsNav workspaceId={workspaceId} active="account" />

            <div>
              <div className="settings-card mb-4 overflow-hidden">
                <div
                  className="h-28 relative"
                  style={{
                    background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #60A5FA 100%)',
                  }}
                >
                  <div
                    className="absolute inset-0 opacity-30"
                    style={{
                      background: 'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.35), transparent 40%)',
                    }}
                  />
                </div>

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
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                          style={{ backgroundColor: 'var(--accent-primary-light)', color: 'var(--accent-primary)' }}
                        >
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
                        <label className="ui-label">Display name</label>
                        <div className="ui-input-icon">
                          <UserRound size={16} className="ui-input-leading" />
                          <input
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
                        <label className="ui-label">Email</label>
                        <div className="ui-input-icon">
                          <Mail size={16} className="ui-input-leading" />
                          <input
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
                        className="ui-control ui-btn-primary disabled:opacity-50 min-w-[132px]"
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
                          className="relative text-left rounded-2xl border p-4 transition-all"
                          style={{
                            borderColor: active ? 'var(--accent-primary)' : 'var(--border-default)',
                            backgroundColor: active ? 'var(--accent-primary-light)' : 'var(--bg-primary)',
                            boxShadow: active ? '0 0 0 3px var(--accent-ring)' : 'none',
                          }}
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
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
