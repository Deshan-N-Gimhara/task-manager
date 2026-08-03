'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getUserWorkspaces, linkUserToWorkspace } from '@/lib/firestore';
import { useAuth } from './AuthContext';
import type { Workspace, Member, Role } from '@/types';

interface WorkspaceContextValue {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  currentMember: Member | null;
  members: Member[];
  userRole: Role | null;
  loading: boolean;
  setCurrentWorkspaceId: (id: string) => void;
  refreshWorkspaces: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

export function WorkspaceProvider({
  children,
  workspaceId,
}: {
  children: React.ReactNode;
  workspaceId?: string;
}) {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [currentMember, setCurrentMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState(workspaceId || '');

  const refreshWorkspaces = async () => {
    if (!user) {
      setWorkspaces([]);
      return;
    }
    try {
      const userWorkspaces = await getUserWorkspaces(user.uid);
      setWorkspaces(userWorkspaces);
    } catch (err) {
      console.error('Error loading workspaces:', err);
    }
  };

  useEffect(() => {
    if (workspaceId) {
      setCurrentWorkspaceId(workspaceId);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('waypoint-last-workspace', workspaceId);
      }
    }
  }, [workspaceId]);

  // When opening a workspace URL, link membership + refresh list
  useEffect(() => {
    if (!user || !currentWorkspaceId) return;

    let cancelled = false;

    const sync = async () => {
      try {
        await linkUserToWorkspace(user.uid, currentWorkspaceId);
        if (!cancelled) {
          await refreshWorkspaces();
        }
      } catch (err) {
        // Not a member of this workspace, or rules blocked link
        console.error('Error syncing workspace membership:', err);
      }
    };

    void sync();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, currentWorkspaceId]);

  // Initial workspace list load
  useEffect(() => {
    if (!user) {
      setWorkspaces([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const loadWorkspaces = async () => {
      setLoading(true);
      try {
        const userWorkspaces = await getUserWorkspaces(user.uid);
        if (!cancelled) {
          setWorkspaces(userWorkspaces);
        }
      } catch (err) {
        console.error('Error loading workspaces:', err);
        if (!cancelled) {
          setWorkspaces([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadWorkspaces();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Listen for current workspace
  useEffect(() => {
    if (!currentWorkspaceId) {
      setCurrentWorkspace(null);
      return;
    }

    const unsub = onSnapshot(
      doc(db, 'workspaces', currentWorkspaceId),
      (snapshot) => {
        if (snapshot.exists()) {
          setCurrentWorkspace({ id: snapshot.id, ...snapshot.data() } as Workspace);
        } else {
          setCurrentWorkspace(null);
        }
      },
      (err) => {
        console.error('Error listening to workspace:', err);
        setCurrentWorkspace(null);
      }
    );

    return unsub;
  }, [currentWorkspaceId]);

  // Listen for members of current workspace
  useEffect(() => {
    if (!currentWorkspaceId) {
      setMembers([]);
      return;
    }

    const unsub = onSnapshot(
      collection(db, 'workspaces', currentWorkspaceId, 'members'),
      (snapshot) => {
        const membersList = snapshot.docs.map(
          (d) => ({ id: d.id, ...d.data() } as Member)
        );
        setMembers(membersList);
      },
      (err) => {
        console.error('Error listening to members:', err);
        setMembers([]);
      }
    );

    return unsub;
  }, [currentWorkspaceId]);

  useEffect(() => {
    if (!user || members.length === 0) {
      setCurrentMember(null);
      return;
    }
    setCurrentMember(members.find((m) => m.id === user.uid) || null);
  }, [user, members]);

  const userRole = currentMember?.role || null;

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        currentWorkspace,
        currentMember,
        members,
        userRole,
        loading,
        setCurrentWorkspaceId,
        refreshWorkspaces,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return ctx;
}
