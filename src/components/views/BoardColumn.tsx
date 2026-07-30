'use client';

import React from 'react';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { TaskCard } from './TaskCard';
import { Plus } from 'lucide-react';
import type { Task, StatusColumn, Member } from '@/types';

interface BoardColumnProps {
  status: StatusColumn;
  tasks: Task[];
  allStatuses: StatusColumn[];
  members: Member[];
  onTaskClick: (task: Task) => void;
  onCreateTask: () => void;
}

function SortableTaskCard({
  task,
  statuses,
  members,
  onClick,
}: {
  task: Task;
  statuses: StatusColumn[];
  members: Member[];
  onClick: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard
        task={task}
        statuses={statuses}
        members={members}
        onClick={onClick}
      />
    </div>
  );
}

export function BoardColumn({
  status,
  tasks,
  allStatuses,
  members,
  onTaskClick,
  onCreateTask,
}: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status.id });

  return (
    <div
      ref={setNodeRef}
      className={`board-column ${isOver ? 'is-over' : ''}`}
      style={{ ['--column-color' as string]: status.color }}
    >
      <div
        className="board-column-header"
        style={{
          borderTop: `3px solid ${status.color}`,
        }}
      >
        <div className="board-column-title">
          <span className="board-column-dot" style={{ backgroundColor: status.color }} />
          <span className="board-column-name">{status.name}</span>
          <span className="board-column-count">{tasks.length}</span>
        </div>
        <button
          onClick={onCreateTask}
          className="sidebar-icon-btn"
          title={`Add task to ${status.name}`}
        >
          <Plus size={15} />
        </button>
      </div>

      <div className="board-column-body">
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              statuses={allStatuses}
              members={members}
              onClick={() => onTaskClick(task)}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="board-empty">
            <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>No tasks yet</span>
            <span>Drag a card here or add one below</span>
          </div>
        )}

        <button onClick={onCreateTask} className="board-add-btn">
          <Plus size={15} />
          Add task
        </button>
      </div>
    </div>
  );
}
