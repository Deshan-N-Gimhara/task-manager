'use client';

import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Avatar } from '@/components/ui/Avatar';
import { formatDistanceToNow } from 'date-fns';
import {
  ArrowRightCircle,
  UserPlus,
  MessageSquare,
  PlusCircle,
  Clock,
  Type,
  AlertCircle,
} from 'lucide-react';
import type { Activity, Member } from '@/types';

interface TaskActivityProps {
  workspaceId: string;
  projectId: string;
  taskId: string;
  members: Member[];
}

const activityIcons: Record<string, React.FC<{ size?: number; className?: string }>> = {
  created: PlusCircle,
  status_change: ArrowRightCircle,
  assignee_change: UserPlus,
  comment: MessageSquare,
  due_date_change: Clock,
  title_change: Type,
  priority_change: AlertCircle,
  description_change: Type,
};

function getActivityDescription(activity: Activity, members: Member[]): string {
  const getMemberName = (id: string) =>
    members.find((m) => m.id === id)?.displayName || 'Someone';

  switch (activity.type) {
    case 'created':
      return 'created this task';
    case 'status_change':
      return `changed status from "${activity.meta.from || '?'}" to "${activity.meta.to || '?'}"`;
    case 'assignee_change':
      const newAssignee = activity.meta.to
        ? getMemberName(activity.meta.to as string)
        : 'unassigned';
      return `assigned to ${newAssignee}`;
    case 'comment':
      return 'added a comment';
    case 'due_date_change':
      return 'changed due date';
    case 'title_change':
      return 'updated the title';
    case 'priority_change':
      return `changed priority to "${activity.meta.to || '?'}"`;
    case 'description_change':
      return 'updated the description';
    default:
      return 'made a change';
  }
}

export function TaskActivity({ workspaceId, projectId, taskId, members }: TaskActivityProps) {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    if (!taskId) return;

    const q = query(
      collection(db, 'workspaces', workspaceId, 'projects', projectId, 'tasks', taskId, 'activity'),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      setActivities(
        snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Activity))
      );
    });

    return unsub;
  }, [workspaceId, projectId, taskId]);

  const getMember = (userId: string) => members.find((m) => m.id === userId);

  return (
    <div className="space-y-2.5">
      {activities.map((activity) => {
        const actor = getMember(activity.actorId);
        const IconComponent = activityIcons[activity.type] || PlusCircle;

        return (
          <div key={activity.id} className="task-comment !items-start">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}
            >
              <span style={{ color: 'var(--text-tertiary)' }}>
                <IconComponent size={14} />
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {actor?.displayName || 'Someone'}
                </span>
                {' '}
                {getActivityDescription(activity, members)}
              </p>
              {activity.createdAt && (
                <span className="text-[11px] mt-1 inline-block" style={{ color: 'var(--text-tertiary)' }}>
                  {formatDistanceToNow(activity.createdAt.toDate(), { addSuffix: true })}
                </span>
              )}
            </div>
          </div>
        );
      })}

      {activities.length === 0 && (
        <div
          className="rounded-xl border border-dashed px-4 py-6 text-center text-sm"
          style={{ borderColor: 'var(--border-default)', color: 'var(--text-tertiary)' }}
        >
          No activity yet
        </div>
      )}
    </div>
  );
}
