'use client';

import Link from 'next/link';
import { Settings, Users, CreditCard, UserRound } from 'lucide-react';

interface SettingsNavProps {
  workspaceId: string;
  active: 'general' | 'members' | 'billing' | 'account';
}

const items = [
  {
    key: 'general' as const,
    label: 'General',
    hint: 'Workspace details',
    href: (id: string) => `/${id}/settings`,
    icon: Settings,
  },
  {
    key: 'members' as const,
    label: 'Members',
    hint: 'People & invites',
    href: (id: string) => `/${id}/settings/members`,
    icon: Users,
  },
  {
    key: 'billing' as const,
    label: 'Billing',
    hint: 'Plans & usage',
    href: (id: string) => `/${id}/billing`,
    icon: CreditCard,
  },
  {
    key: 'account' as const,
    label: 'Profile',
    hint: 'You & appearance',
    href: (id: string) => `/${id}/account`,
    icon: UserRound,
  },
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
            <span className="settings-nav-icon">
              <Icon size={16} />
            </span>
            <span className="settings-nav-text">
              <span className="settings-nav-label">{item.label}</span>
              <span className="settings-nav-hint">{item.hint}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
