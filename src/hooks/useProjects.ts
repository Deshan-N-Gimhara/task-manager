'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Project } from '@/types';

export function useProjects(workspaceId: string) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!workspaceId) {
      setProjects([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'workspaces', workspaceId, 'projects'),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() } as Project))
        .filter((p) => !p.archived);
      setProjects(list);
      setLoading(false);
    });

    return unsub;
  }, [workspaceId]);

  return { projects, loading };
}
