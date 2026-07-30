'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useProjects } from '@/hooks/useProjects';
import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Search, FolderOpen, FileText, X } from 'lucide-react';
import type { Task } from '@/types';

interface CommandPaletteProps {
  workspaceId: string;
  open: boolean;
  onClose: () => void;
}

interface SearchResult {
  type: 'project' | 'task';
  id: string;
  title: string;
  subtitle?: string;
  color?: string;
  href: string;
}

export function CommandPalette({ workspaceId, open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const { projects } = useProjects(workspaceId);
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [allTasks, setAllTasks] = useState<(Task & { projectId: string; projectName: string; projectColor: string })[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (open) {
          onClose();
        } else {
          // Parent should open it — but we handle close here
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setSearchQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
      loadTasks();
    }
  }, [open]);

  const loadTasks = async () => {
    if (!workspaceId) return;
    const tasksList: (Task & { projectId: string; projectName: string; projectColor: string })[] = [];

    for (const project of projects) {
      try {
        const tasksSnap = await getDocs(
          query(collection(db, 'workspaces', workspaceId, 'projects', project.id, 'tasks'))
        );
        for (const doc of tasksSnap.docs) {
          tasksList.push({
            ...(doc.data() as Task),
            id: doc.id,
            projectId: project.id,
            projectName: project.name,
            projectColor: project.color,
          });
        }
      } catch {}
    }

    setAllTasks(tasksList);
  };

  // Search and filter
  useEffect(() => {
    if (!searchQuery.trim()) {
      // Show recent/all projects when no search query
      const projectResults: SearchResult[] = projects.slice(0, 5).map((p) => ({
        type: 'project' as const,
        id: p.id,
        title: p.name,
        subtitle: p.key,
        color: p.color,
        href: `/${workspaceId}/projects/${p.id}?view=board`,
      }));
      setResults(projectResults);
      return;
    }

    const q = searchQuery.toLowerCase();

    const projectResults: SearchResult[] = projects
      .filter((p) => p.name.toLowerCase().includes(q) || p.key.toLowerCase().includes(q))
      .slice(0, 3)
      .map((p) => ({
        type: 'project',
        id: p.id,
        title: p.name,
        subtitle: p.key,
        color: p.color,
        href: `/${workspaceId}/projects/${p.id}?view=board`,
      }));

    const taskResults: SearchResult[] = allTasks
      .filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.displayId.toLowerCase().includes(q)
      )
      .slice(0, 7)
      .map((t) => ({
        type: 'task',
        id: t.id,
        title: t.title,
        subtitle: `${t.displayId} · ${t.projectName}`,
        color: t.projectColor,
        href: `/${workspaceId}/projects/${t.projectId}?view=board&task=${t.id}`,
      }));

    setResults([...projectResults, ...taskResults]);
    setSelectedIndex(0);
  }, [searchQuery, projects, allTasks, workspaceId]);

  const handleSelect = useCallback(
    (result: SearchResult) => {
      router.push(result.href);
      onClose();
    },
    [router, onClose]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      }
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] p-4" onClick={onClose}>
      <div className="absolute inset-0 animate-fade-in" style={{ backgroundColor: 'var(--bg-overlay)' }} />

      <div
        className="relative w-full max-w-lg rounded-xl border shadow-2xl animate-scale-in overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-default)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <Search size={16} style={{ color: 'var(--text-tertiary)' }} />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search projects and tasks..."
            className="flex-1 py-3.5 text-sm bg-transparent outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} style={{ color: 'var(--text-tertiary)' }}>
              <X size={14} />
            </button>
          )}
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-1.5">
          {results.length === 0 && searchQuery && (
            <div className="py-8 text-center text-sm" style={{ color: 'var(--text-tertiary)' }}>
              No results found for &ldquo;{searchQuery}&rdquo;
            </div>
          )}

          {results.map((result, i) => (
            <button
              key={`${result.type}-${result.id}`}
              onClick={() => handleSelect(result)}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-left transition-colors"
              style={{
                backgroundColor: i === selectedIndex ? 'var(--bg-surface-hover)' : 'transparent',
              }}
              onMouseEnter={() => setSelectedIndex(i)}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: result.type === 'project' ? `${result.color}18` : 'var(--bg-surface-hover)',
                }}
              >
                {result.type === 'project' ? (
                  <FolderOpen size={14} style={{ color: result.color }} />
                ) : (
                  <FileText size={14} style={{ color: 'var(--text-secondary)' }} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                  {result.title}
                </div>
                {result.subtitle && (
                  <div className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>
                    {result.subtitle}
                  </div>
                )}
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-surface-hover)', color: 'var(--text-tertiary)' }}>
                {result.type === 'project' ? 'Project' : 'Task'}
              </span>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t text-[10px]" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-tertiary)' }}>
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
