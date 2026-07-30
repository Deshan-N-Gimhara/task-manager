'use client';

import React, { useState, useEffect } from 'react';
import { use } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { createInviteLink, revokeInviteLink, updateMemberRole, removeMember } from '@/lib/firestore';
import { TopBar } from '@/components/layout/TopBar';
import { SettingsNav } from '@/components/layout/SettingsNav';
import { Avatar } from '@/components/ui/Avatar';
import { Link as LinkIcon, Copy, Trash2, Shield, ChevronDown, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import type { InviteLink, Role } from '@/types';

export default function MembersPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = use(params);
  const { user } = useAuth();
  const { members, userRole } = useWorkspace();
  const [inviteLinks, setInviteLinks] = useState<InviteLink[]>([]);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState<string | null>(null);

  const canManage = userRole === 'owner' || userRole === 'admin';

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'workspaces', workspaceId, 'inviteLinks'),
      (snapshot) => {
        setInviteLinks(
          snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as InviteLink))
        );
      }
    );
    return unsub;
  }, [workspaceId]);

  useEffect(() => {
    if (!roleMenuOpen) return;
    const close = () => setRoleMenuOpen(null);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [roleMenuOpen]);

  const handleGenerateLink = async () => {
    if (!user) return;
    setGeneratingLink(true);
    try {
      const tokenId = await createInviteLink(workspaceId, user.uid);
      const link = `${window.location.origin}/invite/${tokenId}`;
      await navigator.clipboard.writeText(link);
      toast.success('Invite link copied to clipboard!');
    } catch {
      toast.error('Failed to generate invite link');
    } finally {
      setGeneratingLink(false);
    }
  };

  const handleCopyLink = async (tokenId: string) => {
    const link = `${window.location.origin}/invite/${tokenId}`;
    await navigator.clipboard.writeText(link);
    toast.success('Link copied!');
  };

  const handleRevokeLink = async (tokenId: string) => {
    try {
      await revokeInviteLink(workspaceId, tokenId);
      toast.success('Invite link revoked');
    } catch {
      toast.error('Failed to revoke link');
    }
  };

  const handleRoleChange = async (userId: string, newRole: Role) => {
    try {
      await updateMemberRole(workspaceId, userId, newRole);
      toast.success('Role updated');
    } catch {
      toast.error('Failed to update role');
    }
    setRoleMenuOpen(null);
  };

  const handleRemoveMember = async (userId: string) => {
    if (!confirm('Remove this member from the workspace?')) return;
    try {
      await removeMember(workspaceId, userId);
      toast.success('Member removed');
    } catch {
      toast.error('Failed to remove member');
    }
  };

  const activeLinks = inviteLinks.filter((l) => !l.revoked);

  return (
    <>
      <TopBar breadcrumbs={[{ label: 'Settings', href: `/${workspaceId}/settings` }, { label: 'Members' }]} />

      <div className="settings-page">
        <div className="settings-wrap">
          <div className="settings-hero">
            <h1>Members</h1>
            <p>Invite teammates and manage roles across this workspace.</p>
          </div>

          <div className="settings-layout">
            <SettingsNav workspaceId={workspaceId} active="members" />

            <div>
              {canManage && (
                <div className="settings-card mb-4">
                  <div className="settings-card-header">
                    <div>
                      <h2>Invite people</h2>
                      <p>Generate a shareable link and send it via Slack, chat, or email.</p>
                    </div>
                  </div>
                  <div className="settings-card-body space-y-4">
                    <button
                      onClick={handleGenerateLink}
                      disabled={generatingLink}
                      className="ui-control ui-btn-primary disabled:opacity-50"
                    >
                      <UserPlus size={15} />
                      {generatingLink ? 'Generating...' : 'Generate invite link'}
                    </button>

                    {activeLinks.length > 0 && (
                      <div className="space-y-2">
                        {activeLinks.map((link) => (
                          <div key={link.id} className="invite-row">
                            <span
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{ backgroundColor: 'var(--accent-primary-light)', color: 'var(--accent-primary)' }}
                            >
                              <LinkIcon size={14} />
                            </span>
                            <span className="flex-1 font-mono text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                              {`${typeof window !== 'undefined' ? window.location.origin : ''}/invite/${link.id}`}
                            </span>
                            <button
                              onClick={() => handleCopyLink(link.id)}
                              className="ui-icon-btn"
                              title="Copy link"
                            >
                              <Copy size={14} />
                            </button>
                            <button
                              onClick={() => handleRevokeLink(link.id)}
                              className="ui-icon-btn"
                              style={{ color: 'var(--color-danger)', backgroundColor: 'var(--color-danger-light)' }}
                              title="Revoke link"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="settings-card">
                <div className="settings-card-header">
                  <div>
                    <h2>Team members</h2>
                    <p>{members.length} people in this workspace.</p>
                  </div>
                </div>
                <div className="settings-card-body">
                  {members.map((member) => (
                    <div key={member.id} className="member-row">
                      <Avatar
                        userId={member.id}
                        name={member.displayName}
                        color={member.avatarColor}
                        size="md"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                          {member.displayName}
                          {member.id === user?.uid && (
                            <span className="text-xs font-medium ml-1.5" style={{ color: 'var(--text-tertiary)' }}>
                              (you)
                            </span>
                          )}
                        </div>
                        <div className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>
                          {member.email}
                        </div>
                      </div>

                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        {canManage && member.id !== user?.uid && member.role !== 'owner' ? (
                          <button
                            onClick={() => setRoleMenuOpen(roleMenuOpen === member.id ? null : member.id)}
                            className="ui-control ui-btn-secondary !min-h-8 !text-xs capitalize"
                          >
                            <Shield size={13} />
                            {member.role}
                            <ChevronDown size={12} />
                          </button>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize"
                            style={{
                              backgroundColor: 'var(--bg-primary)',
                              color: 'var(--text-secondary)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            <Shield size={12} />
                            {member.role}
                          </span>
                        )}

                        {roleMenuOpen === member.id && (
                          <div
                            className="absolute right-0 top-full mt-1.5 w-40 rounded-xl border shadow-lg z-10 p-1.5 animate-scale-in"
                            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
                          >
                            {(['admin', 'member'] as Role[]).map((role) => (
                              <button
                                key={role}
                                onClick={() => handleRoleChange(member.id, role)}
                                className="w-full text-left px-3 py-2 rounded-lg text-sm capitalize transition-colors"
                                style={{
                                  backgroundColor: member.role === role ? 'var(--bg-surface-hover)' : 'transparent',
                                  color: 'var(--text-primary)',
                                }}
                              >
                                {role}
                              </button>
                            ))}
                            <div className="h-px my-1" style={{ backgroundColor: 'var(--border-subtle)' }} />
                            <button
                              onClick={() => handleRemoveMember(member.id)}
                              className="w-full text-left px-3 py-2 rounded-lg text-sm"
                              style={{ color: 'var(--color-danger)' }}
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
