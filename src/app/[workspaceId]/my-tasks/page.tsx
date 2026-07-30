'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { use } from 'react';
import Link from 'next/link';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { useProjects } from '@/hooks/useProjects';
import { updateTask } from '@/lib/firestore';
import { TopBar } from '@/components/layout/TopBar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityIcon } from '@/components/ui/PriorityIcon';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { format, isPast, isToday, isTomorrow, startOfDay } from 'date-fns';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDot,
  AlertCircle,
  Clock3,
  CheckCircle2,
  ListTodo,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Task, StatusColumn } from '@/types';

type MyTask = Task & {
  projectId: string;
  projectName: string;
  projectColor: string;
  statuses: StatusColumn[];
};

type FilterKey = 'all' | 'overdue' | 'today' | 'upcoming' | 'done';

function isDoneStatus(task: MyTask) {
  const status = task.statuses?.find((s) => s.id === task.status);
  return (
    task.status === 'done' ||
    status?.name.toLowerCase() === 'done' ||
    status?.id === 'done'
  );
}

function isOverdue(task: MyTask) {
  if (!task.dueDate || isDoneStatus(task)) return false;
  return isPast(task.dueDate.toDate()) && !isToday(task.dueDate.toDate());
}

function isDueToday(task: MyTask) {
  if (!task.dueDate || isDoneStatus(task)) return false;
  return isToday(task.dueDate.toDate());
}

function isUpcoming(task: MyTask) {
  if (!task.dueDate || isDoneStatus(task)) return false;
  const date = startOfDay(task.dueDate.toDate());
  return date > startOfDay(new Date());
}

function dueLabel(task: MyTask) {
  if (!task.dueDate) return null;
  const date = task.dueDate.toDate();
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'MMM d');
}

export default function MyTasksPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = use(params);
  const { user } = useAuth();
  const { projects } = useProjects(workspaceId);
  const [myTasks, setMyTasks] = useState<MyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user || projects.length === 0) {
      setMyTasks([]);
      setLoading(false);
      return;
    }

    const unsubscribers: (() => void)[] = [];

    for (const project of projects) {
      const unsub = onSnapshot(
        collection(db, 'workspaces', workspaceId, 'projects', project.id, 'tasks'),
        (snapshot) => {
          setMyTasks((prev) => {
            const filtered = prev.filter((t) => t.projectId !== project.id);
            const projectTasks = snapshot.docs
              .map((docSnap) => ({
                ...(docSnap.data() as Task),
                id: docSnap.id,
                projectId: project.id,
                projectName: project.name,
                projectColor: project.color,
                statuses: project.statuses || [],
              }))
              .filter((t) => t.assigneeId === user.uid);
            return [...filtered, ...projectTasks];
          });
          setLoading(false);
        }
      );
      unsubscribers.push(unsub);
    }

    return () => unsubscribers.forEach((u) => u());
  }, [user, projects, workspaceId]);

  const stats = useMemo(() => {
    const open = myTasks.filter((t) => !isDoneStatus(t));
    return {
      total: open.length,
      overdue: myTasks.filter(isOverdue).length,
      today: myTasks.filter(isDueToday).length,
      done: myTasks.filter(isDoneStatus).length,
    };
  }, [myTasks]);

  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'overdue':
        return myTasks.filter(isOverdue);
      case 'today':
        return myTasks.filter(isDueToday);
      case 'upcoming':
        return myTasks.filter(isUpcoming);
      case 'done':
        return myTasks.filter(isDoneStatus);
      default:
        return myTasks.filter((t) => !isDoneStatus(t));
    }
  }, [myTasks, filter]);

  const groupedByProject = useMemo(() => {
    return filteredTasks.reduce(
      (acc, task) => {
        if (!acc[task.projectId]) {
          acc[task.projectId] = {
            name: task.projectName,
            color: task.projectColor,
            tasks: [],
          };
        }
        acc[task.projectId].tasks.push(task);
        return acc;
      },
      {} as Record<string, { name: string; color: string; tasks: MyTask[] }>
    );
  }, [filteredTasks]);

  const filterOptions: { key: FilterKey; label: string; count: number; Icon: typeof ListTodo }[] = [
    { key: 'all', label: 'Open', count: stats.total, Icon: ListTodo },
    { key: 'overdue', label: 'Overdue', count: stats.overdue, Icon: AlertCircle },
    { key: 'today', label: 'Today', count: stats.today, Icon: Clock3 },
    {
      key: 'upcoming',
      label: 'Upcoming',
      count: myTasks.filter(isUpcoming).length,
      Icon: CircleDot,
    },
    { key: 'done', label: 'Done', count: stats.done, Icon: CheckCircle2 },
  ];

  const toggleGroup = (projectId: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(projectId)) next.delete(projectId);
      else next.add(projectId);
      return next;
    });
  };

  const handleToggleDone = async (e: React.MouseEvent, task: MyTask) => {
    e.preventDefault();
    e.stopPropagation();

    const doneStatus =
      task.statuses.find((s) => s.id === 'done' || s.name.toLowerCase() === 'done') ||
      task.statuses[task.statuses.length - 1];
    const todoStatus =
      task.statuses.find((s) => s.id === 'todo' || s.name.toLowerCase().includes('to do')) ||
      task.statuses[0];

    if (!doneStatus || !todoStatus) return;

    const currentlyDone = isDoneStatus(task);
    const newStatus = currentlyDone ? todoStatus.id : doneStatus.id;

    try {
      await updateTask(
        workspaceId,
        task.projectId,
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

  const firstName = user?.displayName?.split(' ')[0] || 'there';

  return (
    <>
      <TopBar breadcrumbs={[{ label: 'My Tasks' }]} onSearch={() => {}} />

      <div className="my-tasks-page">
        <div className="my-tasks-wrap">
          <div className="my-tasks-hero">
            <div>
              <h1>My Tasks</h1>
              <p>
                Good focus, {firstName}. Here&apos;s everything assigned to you across the workspace.
              </p>
            </div>

            <div className="my-tasks-stats">
              <div className="my-tasks-stat accent">
                <span className="my-tasks-stat-label">Open</span>
                <span className="my-tasks-stat-value">{stats.total}</span>
              </div>
              <div className={`my-tasks-stat ${stats.overdue ? 'warn' : ''}`}>
                <span className="my-tasks-stat-label">Overdue</span>
                <span className="my-tasks-stat-value">{stats.overdue}</span>
              </div>
              <div className="my-tasks-stat">
                <span className="my-tasks-stat-label">Today</span>
                <span className="my-tasks-stat-value">{stats.today}</span>
              </div>
              <div className="my-tasks-stat success">
                <span className="my-tasks-stat-label">Done</span>
                <span className="my-tasks-stat-value">{stats.done}</span>
              </div>
            </div>
          </div>

          <div className="my-tasks-filters" role="tablist" aria-label="Filter tasks">
            {filterOptions.map(({ key, label, count, Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                className={`my-tasks-filter ${filter === key ? 'active' : ''}`}
                onClick={() => setFilter(key)}
              >
                <Icon size={14} />
                {label}
                <span className="my-tasks-filter-count">{count}</span>
              </button>
            ))}
          </div>

          {loading && (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full !rounded-2xl" />
              ))}
            </div>
          )}

          {!loading && filteredTasks.length === 0 && (
            <div className="my-tasks-empty-card">
              <EmptyState
                type="tasks"
                title={
                  filter === 'all'
                    ? 'No open tasks'
                    : filter === 'done'
                      ? 'No completed tasks yet'
                      : `No ${filter} tasks`
                }
                description={
                  filter === 'all'
                    ? 'Tasks assigned to you from any project will appear here.'
                    : 'Try another filter, or assign yourself a task from a project.'
                }
              />
            </div>
          )}

          {!loading &&
            Object.entries(groupedByProject).map(([projId, group]) => {
              const isCollapsed = collapsed.has(projId);

              return (
                <div
                  key={projId}
                  className="my-tasks-group"
                  style={{ ['--project-color' as string]: group.color }}
                >
                  <div className="my-tasks-group-header">
                    <button
                      type="button"
                      onClick={() => toggleGroup(projId)}
                      className="my-tasks-group-toggle"
                      aria-expanded={!isCollapsed}
                    >
                      {isCollapsed ? (
                        <ChevronRight size={15} style={{ color: 'var(--text-tertiary)' }} />
                      ) : (
                        <ChevronDown size={15} style={{ color: 'var(--text-tertiary)' }} />
                      )}
                      <span className="my-tasks-group-dot" style={{ backgroundColor: group.color }} />
                      <span className="my-tasks-group-name">{group.name}</span>
                      <span className="my-tasks-group-count">{group.tasks.length}</span>
                    </button>
                    <Link
                      href={`/${workspaceId}/projects/${projId}`}
                      className="my-tasks-group-open inline-flex items-center gap-1"
                    >
                      Open project
                      <ExternalLink size={12} />
                    </Link>
                  </div>

                  {!isCollapsed && (
                    <>
                      <div className="my-tasks-columns">
                        <div className="my-tasks-title-wrap">Task</div>
                        <div className="my-tasks-col-status hidden lg:block">Status</div>
                        <div className="my-tasks-col-due hidden md:block">Due</div>
                        <div className="my-tasks-col-priority">Pri</div>
                      </div>

                      {group.tasks.map((task) => {
                        const status = task.statuses?.find((s) => s.id === task.status);
                        const overdue = isOverdue(task);
                        const done = isDoneStatus(task);
                        const label = dueLabel(task);

                        return (
                          <div key={`${task.projectId}-${task.id}`} className="my-tasks-row">
                            <button
                              type="button"
                              onClick={(e) => handleToggleDone(e, task)}
                              className={`my-tasks-check ${done ? 'done' : ''}`}
                              aria-label={done ? 'Mark incomplete' : 'Mark complete'}
                            >
                              {done && <Check size={12} className="text-white" />}
                            </button>

                            <Link
                              href={`/${workspaceId}/projects/${task.projectId}?view=list&task=${task.id}`}
                              className="my-tasks-row-link"
                            >
                              <div className="my-tasks-title-wrap">
                                <div className={`my-tasks-title truncate ${done ? 'done' : ''}`}>
                                  {task.title}
                                </div>
                                <div className="my-tasks-id">{task.displayId}</div>
                              </div>

                              <div className="my-tasks-col-status hidden lg:flex items-center">
                                {status ? (
                                  <StatusBadge name={status.name} color={status.color} size="sm" />
                                ) : (
                                  <span className="my-tasks-meta muted">—</span>
                                )}
                              </div>

                              <div className="my-tasks-col-due hidden md:flex items-center">
                                {label ? (
                                  <span className={`my-tasks-meta ${overdue ? 'danger' : ''}`}>
                                    <Calendar size={12} />
                                    {label}
                                  </span>
                                ) : (
                                  <span className="my-tasks-meta muted">No date</span>
                                )}
                              </div>

                              <div className="my-tasks-col-priority">
                                <PriorityIcon priority={task.priority} size={15} />
                              </div>
                            </Link>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </>
  );
}
