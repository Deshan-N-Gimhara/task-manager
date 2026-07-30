'use client';

import React, { useState } from 'react';
import { Filter, ArrowUpDown, X } from 'lucide-react';
import type { TaskFilters, TaskSort, SortField, SortDirection, Priority, Member, StatusColumn } from '@/types';

interface FilterBarProps {
  filters: TaskFilters;
  sort: TaskSort;
  members: Member[];
  statuses: StatusColumn[];
  hasActiveFilters: boolean;
  onFilterChange: (key: keyof TaskFilters, value: unknown) => void;
  onSortChange: (sort: TaskSort) => void;
  onClearFilters: () => void;
}

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'order', label: 'Manual order' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'createdAt', label: 'Created date' },
];

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'urgent', label: 'Urgent' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
  { value: 'none', label: 'None' },
];

export function FilterBar({
  filters,
  sort,
  members,
  statuses,
  hasActiveFilters,
  onFilterChange,
  onSortChange,
  onClearFilters,
}: FilterBarProps) {
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showSortPanel, setShowSortPanel] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <button
          onClick={() => {
            setShowFilterPanel(!showFilterPanel);
            setShowSortPanel(false);
          }}
          className="ui-control border !text-xs"
          style={{
            borderColor: hasActiveFilters ? 'var(--accent-primary)' : 'var(--border-default)',
            color: hasActiveFilters ? 'var(--accent-primary)' : 'var(--text-secondary)',
            backgroundColor: hasActiveFilters ? 'var(--accent-primary-light)' : 'var(--bg-surface)',
          }}
        >
          <Filter size={13} />
          Filter
          {hasActiveFilters && (
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            />
          )}
        </button>

        {showFilterPanel && (
          <div
            className="absolute right-0 top-full mt-2 w-72 rounded-xl border shadow-lg z-20 animate-scale-in"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
          >
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Filters</span>
                {hasActiveFilters && (
                  <button
                    onClick={() => {
                      onClearFilters();
                      setShowFilterPanel(false);
                    }}
                    className="text-xs font-medium"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div className="ui-field">
                <label className="ui-label">Assignee</label>
                <select
                  value={filters.assigneeId || ''}
                  onChange={(e) => onFilterChange('assigneeId', e.target.value || null)}
                  className="ui-select !min-h-10"
                >
                  <option value="">All</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.displayName}</option>
                  ))}
                </select>
              </div>

              <div className="ui-field">
                <label className="ui-label">Priority</label>
                <select
                  value={filters.priority || ''}
                  onChange={(e) => onFilterChange('priority', e.target.value || null)}
                  className="ui-select !min-h-10"
                >
                  <option value="">All</option>
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div className="ui-field">
                <label className="ui-label">Status</label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => onFilterChange('status', e.target.value || null)}
                  className="ui-select !min-h-10"
                >
                  <option value="">All</option>
                  {statuses.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="relative">
        <button
          onClick={() => {
            setShowSortPanel(!showSortPanel);
            setShowFilterPanel(false);
          }}
          className="ui-control border !text-xs"
          style={{
            borderColor: 'var(--border-default)',
            color: 'var(--text-secondary)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <ArrowUpDown size={13} />
          Sort
        </button>

        {showSortPanel && (
          <div
            className="absolute right-0 top-full mt-2 w-56 rounded-xl border shadow-lg z-20 p-2 animate-scale-in"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
          >
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  const newDir: SortDirection =
                    sort.field === option.value && sort.direction === 'asc' ? 'desc' : 'asc';
                  onSortChange({ field: option.value, direction: newDir });
                  setShowSortPanel(false);
                }}
                className="flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm transition-colors"
                style={{
                  backgroundColor: sort.field === option.value ? 'var(--bg-surface-hover)' : 'transparent',
                  color: 'var(--text-primary)',
                }}
              >
                <span>{option.label}</span>
                {sort.field === option.value && (
                  <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                    {sort.direction === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="ui-control !px-2.5 border"
          style={{ borderColor: 'var(--border-default)', color: 'var(--text-tertiary)' }}
          title="Clear filters"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
