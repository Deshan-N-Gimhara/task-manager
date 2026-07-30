'use client';

import React from 'react';
import { Inbox, FolderOpen, CheckSquare, Users } from 'lucide-react';

type EmptyStateType = 'tasks' | 'projects' | 'members' | 'general';

interface EmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

const defaults: Record<EmptyStateType, { title: string; description: string; Icon: React.FC<{ size?: number; className?: string }> }> = {
  tasks: {
    title: 'No tasks yet',
    description: 'Create your first task to start tracking your work.',
    Icon: CheckSquare,
  },
  projects: {
    title: 'No projects yet',
    description: 'Create a new project to organize your team\'s work.',
    Icon: FolderOpen,
  },
  members: {
    title: 'No team members',
    description: 'Invite team members to collaborate on this workspace.',
    Icon: Users,
  },
  general: {
    title: 'Nothing here yet',
    description: 'Get started by creating something new.',
    Icon: Inbox,
  },
};

export function EmptyState({ type = 'general', title, description, action }: EmptyStateProps) {
  const config = defaults[type];
  const { Icon } = config;

  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center animate-fade-in-up">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
        style={{ backgroundColor: 'var(--accent-primary-light)' }}
      >
        <span style={{ color: 'var(--accent-primary)' }}>
          <Icon size={26} />
        </span>
      </div>
      <h3
        className="text-lg font-semibold mb-2"
        style={{ color: 'var(--text-primary)' }}
      >
        {title || config.title}
      </h3>
      <p
        className="text-sm max-w-sm mb-6 leading-relaxed"
        style={{ color: 'var(--text-secondary)' }}
      >
        {description || config.description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
}
