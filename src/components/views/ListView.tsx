'use client';

import React, { useState } from 'react';
import { format, isPast, isToday } from 'date-fns';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityIcon } from '@/components/ui/PriorityIcon';
import { EmptyState } from '@/components/ui/EmptyState';
import { TaskRowSkeleton } from '@/components/ui/Skeleton';
import { updateTask } from '@/lib/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { ChevronDown, ChevronRight, Plus, Calendar, Check } from 'lucide-react';
import { toast } from 'sonner';
import type { Task, StatusColumn, Member } from '@/types';

interface ListViewProps {
  workspaceId: string;
  projectId: string;
  tasks: Task[];
  statuses: StatusColumn[];
  members: Member[];
  loading: boolean;
  onTaskClick: (task: Task) => void;
  onCreateTask: (status: string) => void;
}

export function ListView({
  workspaceId,
  projectId,
  tasks,
  statuses,
  members,
  loading,
  onTaskClick,
  onCreateTask,
}: ListViewProps) {
  const { user } = useAuth();
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  const toggleGroup = (statusId: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(statusId)) {
        next.delete(statusId);
      } else {
        next.add(statusId);
      }
      return next;
    });
  };

  const tasksByStatus = (statusId: string) =>
    tasks.filter((t) => t.status === statusId);

  const getMember = (userId: string | null) =>
    userId ? members.find((m) => m.id === userId) : null;

  const handleToggleDone = async (task: Task) => {
    const doneStatus = statuses.find((s) => s.id === 'done' || s.name.toLowerCase() === 'done');
    const todoStatus = statuses.find((s) => s.id === 'todo' || s.name.toLowerCase().includes('to do'));
    if (!doneStatus || !todoStatus) return;

    const newStatus = task.status === doneStatus.id ? todoStatus.id : doneStatus.id;
    try {
      await updateTask(
        workspaceId,
        projectId,
        task.id,
        { status: newStatus } as Partial<Task>,
        user?.uid,
        'status_change',
        { from: task.status, to: newStatus }
      );
    } catch {
      toast.error('Failed to update task');
    }
  };

  const isOverdue = (task: Task) => {
    if (!task.dueDate) return false;
    const doneStatus = statuses.find((s) => s.id === 'done' || s.name.toLowerCase() === 'done');
    if (task.status === doneStatus?.id) return false;
    return isPast(task.dueDate.toDate()) && !isToday(task.dueDate.toDate());
  };

  if (loading) {
    return (
      <div className="list-view">
        <div className="list-group">
          {Array.from({ length: 6 }).map((_, i) => (
            <TaskRowSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center page-content">
        <EmptyState
          type="tasks"
          action={
            <button
              onClick={() => onCreateTask(statuses[0]?.id || 'todo')}
              className="ui-control ui-btn-primary"
            >
              <Plus size={14} />
              Create first task
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="list-view">
      {statuses.map((status) => {
        const statusTasks = tasksByStatus(status.id);
        const isCollapsed = collapsedGroups.has(status.id);
        const doneStatus = statuses.find((s) => s.id === 'done' || s.name.toLowerCase() === 'done');

        return (
          <div
            key={status.id}
            className="list-group"
            style={{
              ['--column-color' as string]: status.color,
              borderTop: `3px solid ${status.color}`,
            }}
          >
            <button
              onClick={() => toggleGroup(status.id)}
              className="list-group-header"
            >
              {isCollapsed ? (
                <ChevronRight size={15} style={{ color: 'var(--text-tertiary)' }} />
              ) : (
                <ChevronDown size={15} style={{ color: 'var(--text-tertiary)' }} />
              )}
              <span className="list-group-dot" style={{ backgroundColor: status.color }} />
              <span className="list-group-name">{status.name}</span>
              <span className="list-group-count">{statusTasks.length}</span>
            </button>

            {!isCollapsed && (
              <>
                {statusTasks.length > 0 && (
                  <div className="list-columns">
                    <div className="list-col-title">Task</div>
                    <div className="list-col-assignee hidden md:block">Assignee</div>
                    <div className="list-col-status hidden lg:block">Status</div>
                    <div className="list-col-due hidden xl:block">Due</div>
                    <div className="list-col-priority">Pri</div>
                  </div>
                )}

                {statusTasks.length === 0 && (
                  <div className="list-empty">No tasks in this status</div>
                )}

                {statusTasks.map((task) => {
                  const assignee = getMember(task.assigneeId);
                  const overdue = isOverdue(task);
                  const isDone = task.status === doneStatus?.id;

                  return (
                    <div
                      key={task.id}
                      className="list-row"
                      onClick={() => onTaskClick(task)}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleDone(task);
                        }}
                        className={`list-check ${isDone ? 'done' : ''}`}
                        aria-label={isDone ? 'Mark incomplete' : 'Mark complete'}
                      >
                        {isDone && <Check size={12} className="text-white" />}
                      </button>

                      <div className="list-col-title">
                        <div
                          className={`list-task-title truncate ${isDone ? 'task-done' : ''}`}
                          style={{ color: isDone ? 'var(--text-tertiary)' : undefined }}
                        >
                          {task.title}
                        </div>
                        <div className="list-task-id">{task.displayId}</div>
                      </div>

                      <div className="list-col-assignee hidden md:flex items-center">
                        {assignee ? (
                          <span className="list-meta-chip !pl-1.5 !pr-2.5 max-w-full">
                            <Avatar
                              userId={assignee.id}
                              name={assignee.displayName}
                              color={assignee.avatarColor}
                              size="xs"
                            />
                            <span className="truncate">{assignee.displayName}</span>
                          </span>
                        ) : (
                          <span className="list-meta-chip muted">Unassigned</span>
                        )}
                      </div>

                      <div className="list-col-status hidden lg:flex items-center">
                        <StatusBadge name={status.name} color={status.color} size="sm" />
                      </div>

                      <div className="list-col-due hidden xl:flex items-center">
                        {task.dueDate ? (
                          <span className={`list-meta-chip ${overdue ? 'danger' : ''}`}>
                            <Calendar size={12} />
                            {format(task.dueDate.toDate(), 'MMM d')}
                          </span>
                        ) : (
                          <span className="list-meta-chip muted">No date</span>
                        )}
                      </div>

                      <div className="list-col-priority flex items-center justify-center">
                        <PriorityIcon priority={task.priority} size={15} />
                      </div>
                    </div>
                  );
                })}

                <button
                  onClick={() => onCreateTask(status.id)}
                  className="list-add-btn"
                >
                  <Plus size={15} />
                  Add task
                </button>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
