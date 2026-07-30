'use client';

import { useState, useMemo, useCallback } from 'react';
import type { Task, TaskFilters, TaskSort, Priority } from '@/types';

const PRIORITY_ORDER: Record<Priority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
  none: 0,
};

export function useFilterSort(tasks: Task[]) {
  const [filters, setFilters] = useState<TaskFilters>({});
  const [sort, setSort] = useState<TaskSort>({ field: 'order', direction: 'asc' });

  const updateFilter = useCallback((key: keyof TaskFilters, value: unknown) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
  }, []);

  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some((v) => v !== null && v !== undefined);
  }, [filters]);

  const filteredAndSortedTasks = useMemo(() => {
    let result = [...tasks];

    // Apply filters
    if (filters.assigneeId) {
      result = result.filter((t) => t.assigneeId === filters.assigneeId);
    }
    if (filters.priority) {
      result = result.filter((t) => t.priority === filters.priority);
    }
    if (filters.label) {
      result = result.filter((t) => t.labels?.includes(filters.label!));
    }
    if (filters.status) {
      result = result.filter((t) => t.status === filters.status);
    }
    if (filters.dueDateFrom) {
      result = result.filter(
        (t) => t.dueDate && t.dueDate.toDate() >= filters.dueDateFrom!
      );
    }
    if (filters.dueDateTo) {
      result = result.filter(
        (t) => t.dueDate && t.dueDate.toDate() <= filters.dueDateTo!
      );
    }

    // Apply sort
    result.sort((a, b) => {
      const dir = sort.direction === 'asc' ? 1 : -1;

      switch (sort.field) {
        case 'dueDate': {
          const aDate = a.dueDate?.toDate().getTime() ?? Infinity;
          const bDate = b.dueDate?.toDate().getTime() ?? Infinity;
          return (aDate - bDate) * dir;
        }
        case 'priority': {
          const aP = PRIORITY_ORDER[a.priority] || 0;
          const bP = PRIORITY_ORDER[b.priority] || 0;
          return (bP - aP) * dir;
        }
        case 'createdAt': {
          const aT = a.createdAt?.toDate().getTime() ?? 0;
          const bT = b.createdAt?.toDate().getTime() ?? 0;
          return (aT - bT) * dir;
        }
        case 'order':
        default:
          return (a.order - b.order) * dir;
      }
    });

    return result;
  }, [tasks, filters, sort]);

  return {
    filters,
    sort,
    setSort,
    updateFilter,
    clearFilters,
    hasActiveFilters,
    filteredTasks: filteredAndSortedTasks,
  };
}
