'use client';

import React from 'react';
import { Filter, ArrowUpDown, X, UserRound, Flag, CircleDot } from 'lucide-react';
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
  { value: 'order', label: 'Manual' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'createdAt', label: 'Created' },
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
  const assigneeName = members.find((m) => m.id === filters.assigneeId)?.displayName;
  const statusName = statuses.find((s) => s.id === filters.status)?.name;
  const priorityLabel = PRIORITIES.find((p) => p.value === filters.priority)?.label;

  const chips: { key: keyof TaskFilters; label: string }[] = [];
  if (filters.assigneeId && assigneeName) {
    chips.push({ key: 'assigneeId', label: `Assignee: ${assigneeName}` });
  }
  if (filters.priority && priorityLabel) {
    chips.push({ key: 'priority', label: `Priority: ${priorityLabel}` });
  }
  if (filters.status && statusName) {
    chips.push({ key: 'status', label: `Status: ${statusName}` });
  }

  const handleSortChange = (field: SortField) => {
    const newDir: SortDirection =
      sort.field === field && sort.direction === 'asc' ? 'desc' : 'asc';
    onSortChange({ field, direction: sort.field === field ? newDir : 'asc' });
  };

  return (
    <div className="flex flex-col items-end gap-2 min-w-0 w-full">
      <div className="filter-bar">
        <div className="filter-bar-group">
          <div className={`filter-field ${filters.assigneeId ? 'active' : ''}`}>
            <span className="filter-field-label">
              <UserRound size={12} />
              <span className="hidden sm:inline">Assignee</span>
            </span>
            <select
              value={filters.assigneeId || ''}
              onChange={(e) => onFilterChange('assigneeId', e.target.value || null)}
              aria-label="Filter by assignee"
            >
              <option value="">All</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName}
                </option>
              ))}
            </select>
          </div>

          <div className={`filter-field ${filters.priority ? 'active' : ''}`}>
            <span className="filter-field-label">
              <Flag size={12} />
              <span className="hidden sm:inline">Priority</span>
            </span>
            <select
              value={filters.priority || ''}
              onChange={(e) => onFilterChange('priority', e.target.value || null)}
              aria-label="Filter by priority"
            >
              <option value="">All</option>
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className={`filter-field ${filters.status ? 'active' : ''}`}>
            <span className="filter-field-label">
              <CircleDot size={12} />
              <span className="hidden sm:inline">Status</span>
            </span>
            <select
              value={filters.status || ''}
              onChange={(e) => onFilterChange('status', e.target.value || null)}
              aria-label="Filter by status"
            >
              <option value="">All</option>
              {statuses.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="filter-bar-divider hidden sm:block" />

        <div className={`filter-field ${sort.field !== 'order' ? 'active' : ''}`}>
          <span className="filter-field-label">
            <ArrowUpDown size={12} />
            <span className="hidden sm:inline">Sort</span>
          </span>
          <select
            value={sort.field}
            onChange={(e) => handleSortChange(e.target.value as SortField)}
            aria-label="Sort tasks"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
                {sort.field === option.value ? (sort.direction === 'asc' ? ' ↑' : ' ↓') : ''}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button type="button" onClick={onClearFilters} className="filter-clear">
            <X size={13} />
            Clear
          </button>
        )}

        {!hasActiveFilters && (
          <span
            className="hidden xl:inline-flex items-center gap-1.5 px-2 text-[11px] font-semibold uppercase tracking-wide"
            style={{ color: 'var(--text-tertiary)' }}
          >
            <Filter size={12} />
            Filters
          </span>
        )}
      </div>

      {chips.length > 0 && (
        <div className="filter-chips">
          {chips.map((chip) => (
            <span key={chip.key} className="filter-chip">
              {chip.label}
              <button
                type="button"
                onClick={() => onFilterChange(chip.key, null)}
                aria-label={`Remove ${chip.label}`}
              >
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
