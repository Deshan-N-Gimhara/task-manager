'use client';

import React, { useState } from 'react';
import { Plus, Check, Trash2 } from 'lucide-react';
import type { Subtask } from '@/types';

interface SubtaskListProps {
  subtasks: Subtask[];
  onChange: (subtasks: Subtask[]) => void;
}

export function SubtaskList({ subtasks, onChange }: SubtaskListProps) {
  const [newTitle, setNewTitle] = useState('');

  const toggleSubtask = (id: string) => {
    onChange(
      subtasks.map((st) =>
        st.id === id ? { ...st, done: !st.done } : st
      )
    );
  };

  const removeSubtask = (id: string) => {
    onChange(subtasks.filter((st) => st.id !== id));
  };

  const addSubtask = () => {
    if (!newTitle.trim()) return;
    onChange([
      ...subtasks,
      {
        id: `st_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        title: newTitle.trim(),
        done: false,
      },
    ]);
    setNewTitle('');
  };

  const completedCount = subtasks.filter((st) => st.done).length;
  const progress = subtasks.length ? (completedCount / subtasks.length) * 100 : 0;

  return (
    <div>
      <div className="task-section-title">
        <span>Subtasks</span>
        {subtasks.length > 0 && (
          <span style={{ color: 'var(--text-secondary)', letterSpacing: 0, textTransform: 'none', fontWeight: 600 }}>
            {completedCount}/{subtasks.length}
          </span>
        )}
      </div>

      {subtasks.length > 0 && (
        <div
          className="h-1.5 rounded-full mb-3 overflow-hidden"
          style={{ backgroundColor: 'var(--bg-surface-hover)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progress}%`,
              backgroundColor: 'var(--color-success)',
            }}
          />
        </div>
      )}

      <div className="space-y-2">
        {subtasks.map((st) => (
          <div key={st.id} className="task-subtask group">
            <button
              onClick={() => toggleSubtask(st.id)}
              className="w-[18px] h-[18px] rounded-[6px] border flex items-center justify-center shrink-0 transition-colors"
              style={{
                borderColor: st.done ? 'var(--color-success)' : 'var(--border-hover)',
                backgroundColor: st.done ? 'var(--color-success)' : 'transparent',
              }}
              aria-label={st.done ? 'Mark incomplete' : 'Mark complete'}
            >
              {st.done && <Check size={11} className="text-white" />}
            </button>
            <span
              className={`text-sm flex-1 ${st.done ? 'line-through' : ''}`}
              style={{ color: st.done ? 'var(--text-tertiary)' : 'var(--text-primary)' }}
            >
              {st.title}
            </span>
            <button
              onClick={() => removeSubtask(st.id)}
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md transition-opacity"
              style={{ color: 'var(--text-tertiary)' }}
              aria-label="Remove subtask"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 mt-3">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') addSubtask();
          }}
          placeholder="Add a subtask..."
          className="ui-input !min-h-10 flex-1"
        />
        <button
          onClick={addSubtask}
          disabled={!newTitle.trim()}
          className="ui-control ui-btn-secondary !px-3 disabled:opacity-40"
          aria-label="Add subtask"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
