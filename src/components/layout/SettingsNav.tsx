'use client';

import Link from 'next/link';
import { Settings, Users, CreditCard, UserRound } from 'lucide-react';

interface SettingsNavProps {
  workspaceId: string;
  active: 'general' | 'members' | 'billing' | 'account';
}

const items = [
  { key: 'general' as const, label: 'General', href: (id: string) => `/${id}/settings`, icon: Settings },
  { key: 'members' as const, label: 'Members', href: (id: string) => `/${id}/settings/members`, icon: Users },
  { key: 'billing' as const, label: 'Billing', href: (id: string) => `/${id}/billing`, icon: CreditCard },
  { key: 'account' as const, label: 'Profile', href: (id: string) => `/${id}/account`, icon: UserRound },
];

export function SettingsNav({ workspaceId, active }: SettingsNavProps) {
  return (
    <nav className="settings-side-nav" aria-label="Settings">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = item.key === active;
        return (
          <Link
            key={item.key}
            href={item.href(workspaceId)}
            className={`settings-nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={16} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
