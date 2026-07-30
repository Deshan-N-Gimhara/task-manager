'use client';

import React, { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { BoardColumn } from './BoardColumn';
import { TaskCard } from './TaskCard';
import { BoardColumnSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { reorderTasks, updateTask } from '@/lib/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { Task, StatusColumn, Member } from '@/types';

interface BoardViewProps {
  workspaceId: string;
  projectId: string;
  tasks: Task[];
  statuses: StatusColumn[];
  members: Member[];
  loading: boolean;
  onTaskClick: (task: Task) => void;
  onCreateTask: (status: string) => void;
}

export function BoardView({
  workspaceId,
  projectId,
  tasks,
  statuses,
  members,
  loading,
  onTaskClick,
  onCreateTask,
}: BoardViewProps) {
  const { user } = useAuth();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor)
  );

  const tasksByStatus = (statusId: string) =>
    tasks
      .filter((t) => t.status === statusId)
      .sort((a, b) => a.order - b.order);

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    // Not needed for simple column-based dnd
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over || !active) return;

    const activeTaskId = active.id as string;
    const overItemId = over.id as string;

    // Find the active task
    const draggedTask = tasks.find((t) => t.id === activeTaskId);
    if (!draggedTask) return;

    // Determine target status (from column id or task's status)
    let targetStatus: string;
    const overTask = tasks.find((t) => t.id === overItemId);

    if (overTask) {
      targetStatus = overTask.status;
    } else {
      // Dropped on a column directly
      targetStatus = overItemId;
    }

    // Get tasks in target column
    const columnTasks = tasksByStatus(targetStatus).filter(
      (t) => t.id !== activeTaskId
    );

    // Find index to insert
    let insertIndex = columnTasks.length;
    if (overTask) {
      insertIndex = columnTasks.findIndex((t) => t.id === overTask.id);
      if (insertIndex === -1) insertIndex = columnTasks.length;
    }

    // Insert the dragged task
    columnTasks.splice(insertIndex, 0, draggedTask);

    // Build reorder updates
    const updates = columnTasks.map((t, i) => ({
      taskId: t.id,
      order: i,
      status: targetStatus,
    }));

    // If moving to a different column, add the status change for the dragged task
    if (draggedTask.status !== targetStatus) {
      try {
        await updateTask(
          workspaceId,
          projectId,
          activeTaskId,
          { status: targetStatus } as Partial<Task>,
          user?.uid,
          'status_change',
          { from: draggedTask.status, to: targetStatus }
        );
      } catch {
        toast.error('Failed to move task');
        return;
      }
    }

    try {
      await reorderTasks(workspaceId, projectId, updates);
    } catch {
      toast.error('Failed to reorder tasks');
    }
  };

  if (loading) {
    return (
      <div className="board-scroll">
        <div className="board-row">
          {Array.from({ length: 3 }).map((_, i) => (
            <BoardColumnSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (statuses.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center page-content">
        <EmptyState
          type="tasks"
          title="No statuses configured"
          description="This project needs status columns to organize tasks."
        />
      </div>
    );
  }

  return (
    <div className="board-scroll">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="board-row">
          {statuses.map((status) => {
            const columnTasks = tasksByStatus(status.id);

            return (
              <BoardColumn
                key={status.id}
                status={status}
                tasks={columnTasks}
                allStatuses={statuses}
                members={members}
                onTaskClick={onTaskClick}
                onCreateTask={() => onCreateTask(status.id)}
              />
            );
          })}
        </div>

        <DragOverlay>
          {activeTask && (
            <div style={{ width: 340 }}>
              <TaskCard
                task={activeTask}
                statuses={statuses}
                members={members}
                onClick={() => {}}
                isDragging
              />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
