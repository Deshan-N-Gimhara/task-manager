'use client';

import React from 'react';

interface SkeletonProps {
  className?: string;
  count?: number;
}

export function Skeleton({ className = '', count = 1 }: SkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`skeleton ${className}`} />
      ))}
    </>
  );
}

export function TaskRowSkeleton() {
  return (
    <div className="list-row" style={{ cursor: 'default' }}>
      <Skeleton className="w-5 h-5 rounded-[7px]" />
      <div className="list-col-title space-y-2">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-3 w-16" />
      </div>
      <div className="list-col-assignee hidden md:block">
        <Skeleton className="h-7 w-28 rounded-lg" />
      </div>
      <div className="list-col-status hidden lg:block">
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="list-col-due hidden xl:block">
        <Skeleton className="h-7 w-20 rounded-lg" />
      </div>
      <div className="list-col-priority flex justify-center">
        <Skeleton className="h-4 w-4 rounded" />
      </div>
    </div>
  );
}

export function BoardColumnSkeleton() {
  return (
    <div className="board-column">
      <div className="board-column-header">
        <div className="board-column-title">
          <Skeleton className="w-2.5 h-2.5 rounded-full" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-7 rounded-full" />
        </div>
      </div>
      <div className="board-column-body">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="task-card space-y-3">
            <Skeleton className="h-4 w-44" />
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-20 rounded-lg" />
              <Skeleton className="w-6 h-6 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectListSkeleton() {
  const widths = ['w-[72%]', 'w-[58%]', 'w-[80%]', 'w-[64%]', 'w-[50%]'];

  return (
    <div className="space-y-0.5" aria-hidden>
      {widths.map((width, i) => (
        <div key={i} className="sidebar-project-item" style={{ cursor: 'default', pointerEvents: 'none' }}>
          <span
            className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 overflow-hidden"
            style={{ backgroundColor: 'var(--bg-surface-hover)' }}
          >
            <Skeleton className="w-2 h-2 !rounded-[3px]" />
          </span>
          <Skeleton className={`h-3.5 ${width} rounded-md`} />
        </div>
      ))}
    </div>
  );
}
