'use client';

import React from 'react';
import { format, isPast, isToday } from 'date-fns';
import { Avatar } from '@/components/ui/Avatar';
import { PriorityIcon } from '@/components/ui/PriorityIcon';
import { Calendar, ListTodo } from 'lucide-react';
import type { Task, StatusColumn, Member } from '@/types';

interface TaskCardProps {
  task: Task;
  statuses: StatusColumn[];
  members: Member[];
  onClick: () => void;
  isDragging?: boolean;
}

export function TaskCard({ task, statuses, members, onClick, isDragging }: TaskCardProps) {
  const assignee = task.assigneeId
    ? members.find((m) => m.id === task.assigneeId)
    : null;

  const doneStatus = statuses.find(
    (s) => s.id === 'done' || s.name.toLowerCase() === 'done'
  );
  const isDone = task.status === doneStatus?.id;

  const overdue =
    task.dueDate &&
    !isDone &&
    isPast(task.dueDate.toDate()) &&
    !isToday(task.dueDate.toDate());

  const subtasks = task.subtasks || [];
  const doneSubtasks = subtasks.filter((s) => s.done).length;
  const labels = (task.labels || []).slice(0, 2);

  return (
    <div
      onClick={onClick}
      className={`task-card ${isDragging ? 'is-dragging' : ''}`}
    >
      {(task.priority !== 'none' || labels.length > 0) && (
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
            {labels.map((label) => (
              <span
                key={label}
                className="task-card-chip"
                style={{ color: 'var(--text-secondary)' }}
              >
                {label}
              </span>
            ))}
          </div>
          {task.priority !== 'none' && (
            <PriorityIcon priority={task.priority} size={14} />
          )}
        </div>
      )}

      <div
        className={`task-card-title ${isDone ? 'task-done' : ''}`}
        style={{ color: isDone ? 'var(--text-tertiary)' : undefined }}
      >
        {task.title}
      </div>

      <div className="task-card-meta">
        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
          <span className="task-card-chip font-mono">{task.displayId}</span>

          {task.dueDate && (
            <span className={`task-card-chip ${overdue ? 'danger' : ''}`}>
              <Calendar size={11} />
              {format(task.dueDate.toDate(), 'MMM d')}
            </span>
          )}

          {subtasks.length > 0 && (
            <span className="task-card-chip">
              <ListTodo size={11} />
              {doneSubtasks}/{subtasks.length}
            </span>
          )}
        </div>

        {assignee ? (
          <Avatar
            userId={assignee.id}
            name={assignee.displayName}
            color={assignee.avatarColor}
            size="xs"
          />
        ) : (
          <span
            className="w-6 h-6 rounded-full border border-dashed shrink-0"
            style={{ borderColor: 'var(--border-default)' }}
            title="Unassigned"
          />
        )}
      </div>
    </div>
  );
}
