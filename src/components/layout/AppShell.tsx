'use client';

import React, { useState } from 'react';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  workspaceId: string;
  children: React.ReactNode;
  onCreateProject: () => void;
}

export function AppShell({ workspaceId, children, onCreateProject }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="h-screen flex overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <Sidebar
        workspaceId={workspaceId}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        onCreateProject={onCreateProject}
      />
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {children}
      </main>
    </div>
  );
}
