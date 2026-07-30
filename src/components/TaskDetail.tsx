'use client';

import React, { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import { Timestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { updateTask, deleteTask } from '@/lib/firestore';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityIcon, getPriorityConfig } from '@/components/ui/PriorityIcon';
import { SubtaskList } from '@/components/SubtaskList';
import { TaskComments } from '@/components/TaskComments';
import { TaskActivity } from '@/components/TaskActivity';
import {
  X,
  Calendar,
  User,
  Flag,
  Trash2,
  ChevronDown,
  CircleDot,
  Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Task, StatusColumn, Member, Priority, Subtask } from '@/types';

interface TaskDetailProps {
  workspaceId: string;
  projectId: string;
  task: Task;
  statuses: StatusColumn[];
  members: Member[];
  open: boolean;
  onClose: () => void;
}

const PRIORITIES: Priority[] = ['urgent', 'high', 'medium', 'low', 'none'];

type Picker = 'status' | 'assignee' | 'priority' | null;

export function TaskDetail({
  workspaceId,
  projectId,
  task,
  statuses,
  members,
  open,
  onClose,
}: TaskDetailProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [picker, setPicker] = useState<Picker>(null);
  const [tab, setTab] = useState<'comments' | 'activity'>('comments');
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTitle(task.title);
    setDescription(task.description);
    setPicker(null);
  }, [task.id, task.title, task.description]);

  useEffect(() => {
    if (!picker) return;
    const onPointerDown = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setPicker(null);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [picker]);

  const currentStatus = statuses.find((s) => s.id === task.status) || statuses[0];
  const assignee = task.assigneeId ? members.find((m) => m.id === task.assigneeId) : null;

  const handleUpdateField = async (
    field: string,
    value: unknown,
    activityType?: string,
    meta?: Record<string, unknown>
  ) => {
    try {
      await updateTask(
        workspaceId,
        projectId,
        task.id,
        { [field]: value } as Partial<Task>,
        user?.uid,
        activityType,
        meta
      );
    } catch {
      toast.error('Failed to update task');
    }
  };

  const handleTitleBlur = () => {
    if (title !== task.title && title.trim()) {
      handleUpdateField('title', title.trim(), 'title_change', {
        from: task.title,
        to: title.trim(),
      });
    }
  };

  const handleDescriptionBlur = () => {
    if (description !== task.description) {
      handleUpdateField('description', description, 'description_change');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      await deleteTask(workspaceId, projectId, task.id);
      toast.success('Task deleted');
      onClose();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const togglePicker = (next: Picker) => {
    setPicker((current) => (current === next ? null : next));
  };

  if (!open) return null;

  return (
    <>
      <div className="task-drawer-overlay animate-fade-in" onClick={onClose} />

      <div className="task-drawer animate-slide-in-right" ref={panelRef}>
        <div className="task-drawer-header">
          <div className="task-drawer-id">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: currentStatus?.color || 'var(--accent-primary)' }}
            />
            {task.displayId}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleDelete}
              className="ui-icon-btn"
              style={{ color: 'var(--color-danger)', backgroundColor: 'var(--color-danger-light)' }}
              title="Delete task"
            >
              <Trash2 size={15} />
            </button>
            <button onClick={onClose} className="ui-icon-btn" aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="task-drawer-body">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            className="task-drawer-title"
            placeholder="Task title"
          />

          <div className="task-props">
            {/* Status */}
            <div className="task-prop">
              <span className="task-prop-label">
                <CircleDot size={12} />
                Status
              </span>
              <button className="task-prop-trigger" onClick={() => togglePicker('status')}>
                <StatusBadge name={currentStatus.name} color={currentStatus.color} />
                <ChevronDown size={14} className="ml-auto" style={{ color: 'var(--text-tertiary)' }} />
              </button>
              {picker === 'status' && (
                <div className="task-prop-menu animate-scale-in">
                  {statuses.map((s) => (
                    <button
                      key={s.id}
                      className={`task-prop-option ${s.id === task.status ? 'active' : ''}`}
                      onClick={() => {
                        handleUpdateField('status', s.id, 'status_change', {
                          from: task.status,
                          to: s.id,
                        });
                        setPicker(null);
                      }}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Assignee */}
            <div className="task-prop">
              <span className="task-prop-label">
                <User size={12} />
                Assignee
              </span>
              <button className="task-prop-trigger" onClick={() => togglePicker('assignee')}>
                {assignee ? (
                  <>
                    <Avatar userId={assignee.id} name={assignee.displayName} color={assignee.avatarColor} size="xs" />
                    <span className="truncate">{assignee.displayName}</span>
                  </>
                ) : (
                  <span style={{ color: 'var(--text-tertiary)' }}>Unassigned</span>
                )}
                <ChevronDown size={14} className="ml-auto shrink-0" style={{ color: 'var(--text-tertiary)' }} />
              </button>
              {picker === 'assignee' && (
                <div className="task-prop-menu animate-scale-in">
                  <button
                    className={`task-prop-option ${!task.assigneeId ? 'active' : ''}`}
                    onClick={() => {
                      handleUpdateField('assigneeId', null, 'assignee_change', {
                        from: task.assigneeId,
                        to: null,
                      });
                      setPicker(null);
                    }}
                  >
                    <User size={14} style={{ color: 'var(--text-tertiary)' }} />
                    Unassigned
                  </button>
                  {members.map((m) => (
                    <button
                      key={m.id}
                      className={`task-prop-option ${m.id === task.assigneeId ? 'active' : ''}`}
                      onClick={() => {
                        handleUpdateField('assigneeId', m.id, 'assignee_change', {
                          from: task.assigneeId,
                          to: m.id,
                        });
                        setPicker(null);
                      }}
                    >
                      <Avatar userId={m.id} name={m.displayName} color={m.avatarColor} size="xs" />
                      <span className="truncate">{m.displayName}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Priority */}
            <div className="task-prop">
              <span className="task-prop-label">
                <Flag size={12} />
                Priority
              </span>
              <button className="task-prop-trigger" onClick={() => togglePicker('priority')}>
                <PriorityIcon priority={task.priority} showLabel />
                <ChevronDown size={14} className="ml-auto" style={{ color: 'var(--text-tertiary)' }} />
              </button>
              {picker === 'priority' && (
                <div className="task-prop-menu animate-scale-in">
                  {PRIORITIES.map((p) => {
                    const config = getPriorityConfig(p);
                    return (
                      <button
                        key={p}
                        className={`task-prop-option ${p === task.priority ? 'active' : ''}`}
                        onClick={() => {
                          handleUpdateField('priority', p, 'priority_change', {
                            from: task.priority,
                            to: p,
                          });
                          setPicker(null);
                        }}
                      >
                        <PriorityIcon priority={p} />
                        <span>{config.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Due date */}
            <div className="task-prop">
              <span className="task-prop-label">
                <Calendar size={12} />
                Due date
              </span>
              <input
                type="date"
                value={task.dueDate ? format(task.dueDate.toDate(), 'yyyy-MM-dd') : ''}
                onChange={(e) => {
                  const date = e.target.value ? new Date(e.target.value) : null;
                  handleUpdateField(
                    'dueDate',
                    date ? Timestamp.fromDate(date) : null,
                    'due_date_change',
                    { to: e.target.value || null }
                  );
                }}
                className="ui-input !min-h-[34px] !text-[13px]"
              />
            </div>
          </div>

          {/* Labels */}
          <div className="task-section">
            <div className="task-section-title">
              <span className="inline-flex items-center gap-1.5">
                <Tag size={12} />
                Labels
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {task.labels?.length ? (
                task.labels.map((label) => (
                  <span
                    key={label}
                    className="task-card-chip"
                    style={{ color: 'var(--text-secondary)', minHeight: 28, padding: '0 10px' }}
                  >
                    {label}
                  </span>
                ))
              ) : (
                <span className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                  No labels yet
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="task-section">
            <div className="task-section-title">Description</div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleDescriptionBlur}
              placeholder="Add a description..."
              rows={4}
              className="ui-textarea"
            />
          </div>

          {/* Subtasks */}
          <div className="task-section">
            <SubtaskList
              subtasks={task.subtasks || []}
              onChange={(subtasks: Subtask[]) => handleUpdateField('subtasks', subtasks)}
            />
          </div>

          {/* Comments / Activity */}
          <div className="task-section !mb-0">
            <div className="task-tabs">
              <button
                className={`task-tab ${tab === 'comments' ? 'active' : ''}`}
                onClick={() => setTab('comments')}
              >
                Comments
              </button>
              <button
                className={`task-tab ${tab === 'activity' ? 'active' : ''}`}
                onClick={() => setTab('activity')}
              >
                Activity
              </button>
            </div>

            {tab === 'comments' ? (
              <TaskComments
                workspaceId={workspaceId}
                projectId={projectId}
                taskId={task.id}
                members={members}
              />
            ) : (
              <TaskActivity
                workspaceId={workspaceId}
                projectId={projectId}
                taskId={task.id}
                members={members}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
