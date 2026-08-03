'use client';

import React, { useState, useEffect } from 'react';
import { use } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useTasks } from '@/hooks/useTasks';
import { useFilterSort } from '@/hooks/useFilterSort';
import { TopBar } from '@/components/layout/TopBar';
import { BoardView } from '@/components/views/BoardView';
import { ListView } from '@/components/views/ListView';
import { TaskDetail } from '@/components/TaskDetail';
import { CreateTaskDialog } from '@/components/CreateTaskDialog';
import { FilterBar } from '@/components/FilterBar';
import { AvatarGroup } from '@/components/ui/Avatar';
import { updateProject } from '@/lib/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { Settings, Edit3, Plus } from 'lucide-react';
import { toast } from 'sonner';
import type { Project, Task, StatusColumn } from '@/types';

export default function ProjectPage({
  params,
}: {
  params: Promise<{ workspaceId: string; projectId: string }>;
}) {
  const { workspaceId, projectId } = use(params);
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { members, userRole } = useWorkspace();

  const [project, setProject] = useState<Project | null>(null);
  const [view, setView] = useState<'board' | 'list'>(
    (searchParams.get('view') as 'board' | 'list') || 'board'
  );
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [createTaskStatus, setCreateTaskStatus] = useState<string>('');
  const [editingName, setEditingName] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const { tasks, loading: tasksLoading } = useTasks(workspaceId, projectId);
  const {
    filters,
    sort,
    setSort,
    updateFilter,
    clearFilters,
    hasActiveFilters,
    filteredTasks,
  } = useFilterSort(tasks);

  // Listen for project data
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'workspaces', workspaceId, 'projects', projectId),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = { id: snapshot.id, ...snapshot.data() } as Project;
          setProject(data);
          setProjectName(data.name);
        }
      }
    );
    return unsub;
  }, [workspaceId, projectId]);

  // Update URL when view changes
  const handleViewChange = (newView: 'board' | 'list') => {
    setView(newView);
    router.replace(`/${workspaceId}/projects/${projectId}?view=${newView}`, { scroll: false });
  };

  const handleCreateTask = (status: string) => {
    setCreateTaskStatus(status);
    setShowCreateTask(true);
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
  };

  const handleSaveName = async () => {
    if (!projectName.trim() || projectName === project?.name) {
      setEditingName(false);
      return;
    }
    try {
      await updateProject(workspaceId, projectId, { name: projectName.trim() } as Partial<Project>);
      toast.success('Project renamed');
    } catch {
      toast.error('Failed to rename project');
    }
    setEditingName(false);
  };

  const canEdit = userRole === 'owner' || userRole === 'admin';
  const statuses: StatusColumn[] = project?.statuses || [];

  // Keep selectedTask in sync with real-time data
  useEffect(() => {
    if (selectedTask) {
      const updated = tasks.find((t) => t.id === selectedTask.id);
      if (updated) {
        setSelectedTask(updated);
      }
    }
  }, [tasks, selectedTask?.id]);

  return (
    <>
      <TopBar
        breadcrumbs={[
          { label: 'Projects', href: `/${workspaceId}/my-tasks` },
          { label: project?.name || 'Project' },
        ]}
        view={view}
        onViewChange={handleViewChange}
        onSearch={() => setShowSearch(true)}
        onNewTask={() => handleCreateTask(statuses[0]?.id || 'todo')}
        showViewToggle
        showNewTask
      />

      {/* Project header */}
      <div className="project-header">
        <div className="project-title-row">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3 min-w-0">
              {project?.color && (
                <div
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: project.color }}
                />
              )}

              {editingName && canEdit ? (
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  onBlur={handleSaveName}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveName();
                    if (e.key === 'Escape') {
                      setProjectName(project?.name || '');
                      setEditingName(false);
                    }
                  }}
                  className="text-xl font-bold bg-transparent outline-none border-b-2 w-full max-w-md"
                  style={{
                    color: 'var(--text-primary)',
                    borderColor: 'var(--accent-primary)',
                  }}
                  autoFocus
                />
              ) : (
                <h1
                  className="text-xl font-bold truncate cursor-pointer tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                  onClick={() => canEdit && setEditingName(true)}
                  title={canEdit ? 'Click to edit' : undefined}
                >
                  {project?.name || 'Loading...'}
                </h1>
              )}
            </div>
            {project?.description && (
              <p
                className="text-sm mt-1.5 truncate"
                style={{ color: 'var(--text-secondary)', paddingLeft: '26px' }}
              >
                {project.description}
              </p>
            )}
          </div>

          <div className="shrink-0 pt-0.5">
            <AvatarGroup
              users={members.map((m) => ({
                id: m.id,
                name: m.displayName,
                color: m.avatarColor,
              }))}
              max={4}
              size="sm"
            />
          </div>
        </div>

        <div className="project-filter-row">
          <FilterBar
            filters={filters}
            sort={sort}
            members={members}
            statuses={statuses}
            hasActiveFilters={hasActiveFilters}
            onFilterChange={updateFilter}
            onSortChange={setSort}
            onClearFilters={clearFilters}
          />
        </div>
      </div>

      {/* View content */}
      {view === 'board' ? (
        <BoardView
          workspaceId={workspaceId}
          projectId={projectId}
          tasks={filteredTasks}
          statuses={statuses}
          members={members}
          loading={tasksLoading}
          onTaskClick={handleTaskClick}
          onCreateTask={handleCreateTask}
        />
      ) : (
        <ListView
          workspaceId={workspaceId}
          projectId={projectId}
          tasks={filteredTasks}
          statuses={statuses}
          members={members}
          loading={tasksLoading}
          onTaskClick={handleTaskClick}
          onCreateTask={handleCreateTask}
        />
      )}

      {/* Task detail */}
      {selectedTask && (
        <TaskDetail
          workspaceId={workspaceId}
          projectId={projectId}
          task={selectedTask}
          statuses={statuses}
          members={members}
          open={!!selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}

      {/* Create task dialog */}
      <CreateTaskDialog
        workspaceId={workspaceId}
        projectId={projectId}
        statuses={statuses}
        members={members}
        defaultStatus={createTaskStatus}
        open={showCreateTask}
        onClose={() => setShowCreateTask(false)}
      />
    </>
  );
}
