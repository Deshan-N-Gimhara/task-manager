'use client';

import React from 'react';
import {
  AlertCircle,
  ArrowUp,
  ArrowRight,
  ArrowDown,
  Minus,
} from 'lucide-react';
import type { Priority } from '@/types';

interface PriorityIconProps {
  priority: Priority;
  showLabel?: boolean;
  size?: number;
  className?: string;
}

const priorityConfig: Record<Priority, { label: string; color: string; Icon: React.FC<{ size?: number; className?: string }> }> = {
  urgent: { label: 'Urgent', color: '#EF4444', Icon: AlertCircle },
  high: { label: 'High', color: '#F97316', Icon: ArrowUp },
  medium: { label: 'Medium', color: '#F59E0B', Icon: ArrowRight },
  low: { label: 'Low', color: '#3B82F6', Icon: ArrowDown },
  none: { label: 'None', color: '#9CA3AF', Icon: Minus },
};

export function PriorityIcon({ priority, showLabel = false, size = 14, className = '' }: PriorityIconProps) {
  const config = priorityConfig[priority];
  const { Icon } = config;

  return (
    <span className={`inline-flex items-center gap-1 ${className}`} title={config.label}>
      <span style={{ color: config.color }}>
        <Icon size={size} />
      </span>
      {showLabel && (
        <span className="text-xs font-medium" style={{ color: config.color }}>
          {config.label}
        </span>
      )}
    </span>
  );
}

export function getPriorityConfig(priority: Priority) {
  return priorityConfig[priority];
}
