'use client';

import React from 'react';
import { getInitials, getAvatarColor } from '@/types';

interface AvatarProps {
  userId?: string;
  name: string;
  color?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  ring?: boolean;
}

const sizeMap = {
  xs: { container: 'w-6 h-6', text: 'text-[10px]' },
  sm: { container: 'w-7 h-7', text: 'text-[11px]' },
  md: { container: 'w-8 h-8', text: 'text-xs' },
  lg: { container: 'w-10 h-10', text: 'text-sm' },
};

export function Avatar({ userId, name, color, size = 'md', className = '', ring = false }: AvatarProps) {
  const bgColor = color || (userId ? getAvatarColor(userId) : '#6366F1');
  const initials = getInitials(name || '?');
  const s = sizeMap[size];

  return (
    <div
      className={`${s.container} rounded-full flex items-center justify-center font-semibold text-white shrink-0 ${className}`}
      style={{
        backgroundColor: bgColor,
        boxShadow: ring ? '0 0 0 2px var(--bg-surface)' : undefined,
      }}
      title={name}
    >
      <span className={s.text}>{initials}</span>
    </div>
  );
}

interface AvatarGroupProps {
  users: { id: string; name: string; color?: string }[];
  max?: number;
  size?: 'xs' | 'sm' | 'md';
}

export function AvatarGroup({ users, max = 4, size = 'sm' }: AvatarGroupProps) {
  const visible = users.slice(0, max);
  const remaining = users.length - max;

  return (
    <div className="flex -space-x-1.5">
      {visible.map((user) => (
        <Avatar
          key={user.id}
          userId={user.id}
          name={user.name}
          color={user.color}
          size={size}
          ring
        />
      ))}
      {remaining > 0 && (
        <div
          className={`${sizeMap[size].container} rounded-full flex items-center justify-center font-medium`}
          style={{
            backgroundColor: 'var(--bg-surface-hover)',
            color: 'var(--text-secondary)',
            boxShadow: '0 0 0 2px var(--bg-surface)',
          }}
        >
          <span className={sizeMap[size].text}>+{remaining}</span>
        </div>
      )}
    </div>
  );
}
