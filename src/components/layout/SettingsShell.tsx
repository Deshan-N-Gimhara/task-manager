'use client';

import React from 'react';
import { TopBar } from '@/components/layout/TopBar';
import { SettingsNav } from '@/components/layout/SettingsNav';

interface SettingsShellProps {
  workspaceId: string;
  active: 'general' | 'members' | 'billing' | 'account';
  title: string;
  description: string;
  breadcrumbs: { label: string; href?: string }[];
  children: React.ReactNode;
}

export function SettingsShell({
  workspaceId,
  active,
  title,
  description,
  breadcrumbs,
  children,
}: SettingsShellProps) {
  return (
    <>
      <TopBar breadcrumbs={breadcrumbs} />

      <div className="settings-page">
        <div className="settings-wrap">
          <header className="settings-hero">
            <div className="settings-hero-copy">
              <p className="settings-kicker">Workspace</p>
              <h1>{title}</h1>
              <p>{description}</p>
            </div>
          </header>

          <div className="settings-layout">
            <aside className="settings-nav-panel">
              <div className="settings-nav-panel-label">Settings</div>
              <SettingsNav workspaceId={workspaceId} active={active} />
            </aside>

            <div className="settings-main">{children}</div>
          </div>
        </div>
      </div>
    </>
  );
}
