'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import {
  LayoutGrid,
  List,
  Search,
  Sun,
  Moon,
  Plus,
} from 'lucide-react';

interface TopBarProps {
  breadcrumbs?: { label: string; href?: string }[];
  view?: 'board' | 'list';
  onViewChange?: (view: 'board' | 'list') => void;
  onSearch?: () => void;
  onNewTask?: () => void;
  showViewToggle?: boolean;
  showNewTask?: boolean;
}

export function TopBar({
  breadcrumbs = [],
  view = 'board',
  onViewChange,
  onSearch,
  onNewTask,
  showViewToggle = false,
  showNewTask = false,
}: TopBarProps) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header
      className="flex items-center justify-between gap-4 px-4 lg:px-6 border-b shrink-0"
      style={{
        height: 'var(--topbar-height)',
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        {breadcrumbs.map((crumb, i) => (
          <React.Fragment key={i}>
            {i > 0 && (
              <span className="text-sm shrink-0" style={{ color: 'var(--text-tertiary)' }}>/</span>
            )}
            {crumb.href ? (
              <a
                href={crumb.href}
                className="text-sm hover:underline truncate"
                style={{ color: i === breadcrumbs.length - 1 ? 'var(--text-primary)' : 'var(--text-secondary)' }}
              >
                {crumb.label}
              </a>
            ) : (
              <span
                className="text-sm font-semibold truncate"
                style={{ color: 'var(--text-primary)' }}
              >
                {crumb.label}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {showViewToggle && onViewChange && (
          <div
            className="flex items-center rounded-lg border p-1"
            style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-primary)' }}
          >
            <button
              onClick={() => onViewChange('list')}
              className="ui-control !min-h-8 !px-2.5 !text-xs"
              style={{
                backgroundColor: view === 'list' ? 'var(--bg-surface)' : 'transparent',
                color: view === 'list' ? 'var(--text-primary)' : 'var(--text-tertiary)',
                boxShadow: view === 'list' ? 'var(--shadow-sm)' : 'none',
              }}
            >
              <List size={14} />
              List
            </button>
            <button
              onClick={() => onViewChange('board')}
              className="ui-control !min-h-8 !px-2.5 !text-xs"
              style={{
                backgroundColor: view === 'board' ? 'var(--bg-surface)' : 'transparent',
                color: view === 'board' ? 'var(--text-primary)' : 'var(--text-tertiary)',
                boxShadow: view === 'board' ? 'var(--shadow-sm)' : 'none',
              }}
            >
              <LayoutGrid size={14} />
              Board
            </button>
          </div>
        )}

        <button
          onClick={onSearch}
          className="ui-control border"
          style={{
            borderColor: 'var(--border-default)',
            color: 'var(--text-tertiary)',
            backgroundColor: 'var(--bg-surface)',
          }}
          title="Search (Ctrl+K)"
        >
          <Search size={14} />
          <span className="hidden sm:inline">Search...</span>
          <kbd
            className="hidden sm:inline text-[11px] px-1.5 py-0.5 rounded border ml-1"
            style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-tertiary)' }}
          >
            ⌘K
          </kbd>
        </button>

        <button
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          className="ui-control !px-2.5 border"
          style={{
            borderColor: 'var(--border-default)',
            color: 'var(--text-secondary)',
            backgroundColor: 'var(--bg-surface)',
          }}
          title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {resolvedTheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {showNewTask && (
          <button
            onClick={onNewTask}
            className="ui-control text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Plus size={15} />
            New task
          </button>
        )}
      </div>
    </header>
  );
}
