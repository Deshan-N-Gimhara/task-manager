'use client';

import React from 'react';

interface StatusBadgeProps {
  name: string;
  color: string;
  size?: 'sm' | 'md';
  onClick?: () => void;
  className?: string;
}

export function StatusBadge({ name, color, size = 'sm', onClick, className = '' }: StatusBadgeProps) {
  const sizeStyles = size === 'sm'
    ? 'text-xs px-2 py-0.5'
    : 'text-sm px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap ${sizeStyles} ${onClick ? 'cursor-pointer hover:opacity-80' : ''} ${className}`}
      style={{
        backgroundColor: `${color}18`,
        color: color,
        border: `1px solid ${color}30`,
      }}
      onClick={onClick}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
      {name}
    </span>
  );
}
