'use client';

import React, { useState } from 'react';
import { use } from 'react';
import { AuthGuard } from '@/components/AuthGuard';
import { WorkspaceProvider } from '@/contexts/WorkspaceContext';
import { AppShell } from '@/components/layout/AppShell';
import { CreateProjectDialog } from '@/components/CreateProjectDialog';
import { CommandPalette } from '@/components/CommandPalette';

export default function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = use(params);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  return (
    <AuthGuard>
      <WorkspaceProvider workspaceId={workspaceId}>
        <AppShell
          workspaceId={workspaceId}
          onCreateProject={() => setShowCreateProject(true)}
        >
          {children}
        </AppShell>

        <CreateProjectDialog
          workspaceId={workspaceId}
          open={showCreateProject}
          onClose={() => setShowCreateProject(false)}
        />

        <CommandPalette
          workspaceId={workspaceId}
          open={showSearch}
          onClose={() => setShowSearch(false)}
        />
      </WorkspaceProvider>
    </AuthGuard>
  );
}
