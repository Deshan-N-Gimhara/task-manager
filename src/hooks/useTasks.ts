'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Task } from '@/types';

export function useTasks(workspaceId: string, projectId: string) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!workspaceId || !projectId) {
      setTasks([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'workspaces', workspaceId, 'projects', projectId, 'tasks'),
      orderBy('order', 'asc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Task)
      );
      setTasks(list);
      setLoading(false);
    });

    return unsub;
  }, [workspaceId, projectId]);

  return { tasks, loading };
}
