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
    <header className="topbar">
      <div className="topbar-left">
        {breadcrumbs.map((crumb, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="topbar-sep">/</span>}
            {crumb.href ? (
              <a href={crumb.href} className="topbar-crumb link truncate">
                {crumb.label}
              </a>
            ) : (
              <span className={`topbar-crumb truncate ${i === breadcrumbs.length - 1 ? 'current' : ''}`}>
                {crumb.label}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="topbar-right">
        {showViewToggle && onViewChange && (
          <div className="topbar-view-toggle">
            <button
              type="button"
              onClick={() => onViewChange('list')}
              className={`topbar-view-btn ${view === 'list' ? 'active' : ''}`}
            >
              <List size={14} />
              List
            </button>
            <button
              type="button"
              onClick={() => onViewChange('board')}
              className={`topbar-view-btn ${view === 'board' ? 'active' : ''}`}
            >
              <LayoutGrid size={14} />
              Board
            </button>
          </div>
        )}

        <button
          type="button"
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
            style={{
              borderColor: 'var(--border-default)',
              backgroundColor: 'var(--bg-primary)',
              color: 'var(--text-tertiary)',
            }}
          >
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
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
            type="button"
            onClick={onNewTask}
            className="ui-control text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Plus size={15} />
            <span className="hidden sm:inline">New task</span>
          </button>
        )}
      </div>
    </header>
  );
}
