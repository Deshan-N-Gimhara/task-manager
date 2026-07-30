'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Member } from '@/types';

export function useMembers(workspaceId: string) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!workspaceId) {
      setMembers([]);
      setLoading(false);
      return;
    }

    const unsub = onSnapshot(
      collection(db, 'workspaces', workspaceId, 'members'),
      (snapshot) => {
        const list = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Member)
        );
        setMembers(list);
        setLoading(false);
      }
    );

    return unsub;
  }, [workspaceId]);

  return { members, loading };
}
