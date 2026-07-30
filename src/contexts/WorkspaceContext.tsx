'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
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

  // Listen for all workspaces the user belongs to
  useEffect(() => {
    if (!user) {
      setWorkspaces([]);
      setLoading(false);
      return;
    }

    // Query all workspaces where user is a member
    // We need to check each workspace's members subcollection
    // For simplicity, we'll use collectionGroup query
    const membershipsQuery = query(
      collection(db, 'workspaces'),
    );

    // Instead, listen to all workspaces and filter by membership
    const loadWorkspaces = async () => {
      try {
        // Use collectionGroup to find all member docs for this user
        const memberDocsQuery = query(
          collection(db, 'workspaces'),
        );

        // Simpler approach: listen to workspaces and check membership
        const allWorkspacesSnap = await getDocs(memberDocsQuery);
        const userWorkspaces: Workspace[] = [];

        for (const wsDoc of allWorkspacesSnap.docs) {
          const memberRef = doc(db, 'workspaces', wsDoc.id, 'members', user.uid);
          // We'll check membership via snapshot
          const memberSnap = await getDocs(
            query(collection(db, 'workspaces', wsDoc.id, 'members'), where('__name__', '==', user.uid))
          );
          if (!memberSnap.empty) {
            userWorkspaces.push({ id: wsDoc.id, ...wsDoc.data() } as Workspace);
          }
        }

        setWorkspaces(userWorkspaces);
        setLoading(false);
      } catch (err) {
        console.error('Error loading workspaces:', err);
        setLoading(false);
      }
    };

    loadWorkspaces();
  }, [user]);

  // Listen for current workspace
  useEffect(() => {
    if (!currentWorkspaceId) return;

    const unsub = onSnapshot(doc(db, 'workspaces', currentWorkspaceId), (snapshot) => {
      if (snapshot.exists()) {
        setCurrentWorkspace({ id: snapshot.id, ...snapshot.data() } as Workspace);
      }
    });

    return unsub;
  }, [currentWorkspaceId]);

  // Listen for members of current workspace
  useEffect(() => {
    if (!currentWorkspaceId) return;

    const unsub = onSnapshot(
      collection(db, 'workspaces', currentWorkspaceId, 'members'),
      (snapshot) => {
        const membersList = snapshot.docs.map(
          (d) => ({ id: d.id, ...d.data() } as Member)
        );
        setMembers(membersList);
      }
    );

    return unsub;
  }, [currentWorkspaceId]);

  // Set current member from members list
  useEffect(() => {
    if (!user || members.length === 0) {
      setCurrentMember(null);
      return;
    }
    const me = members.find((m) => m.id === user.uid) || null;
    setCurrentMember(me);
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
