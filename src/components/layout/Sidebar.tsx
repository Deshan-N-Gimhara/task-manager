'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useProjects } from '@/hooks/useProjects';
import { Avatar } from '@/components/ui/Avatar';
import { ProjectListSkeleton } from '@/components/ui/Skeleton';
import {
  CheckSquare,
  Settings,
  CreditCard,
  Plus,
  ChevronDown,
  LogOut,
  User,
  PanelLeftClose,
  PanelLeft,
  Check,
} from 'lucide-react';

interface SidebarProps {
  workspaceId: string;
  collapsed: boolean;
  onToggle: () => void;
  onCreateProject: () => void;
}

export function Sidebar({ workspaceId, collapsed, onToggle, onCreateProject }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { currentWorkspace, workspaces, setCurrentWorkspaceId } = useWorkspace();
  const { projects, loading: projectsLoading } = useProjects(workspaceId);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showWsSwitcher, setShowWsSwitcher] = useState(false);
  const wsMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => pathname === path;
  const isProjectActive = (projectId: string) => pathname.includes(`/projects/${projectId}`);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (wsMenuRef.current && !wsMenuRef.current.contains(target)) {
        setShowWsSwitcher(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  if (collapsed) {
    return (
      <aside
        className="sidebar items-center py-4 px-2 gap-1.5"
        style={{ width: 'var(--sidebar-collapsed-width)' }}
      >
        <button
          onClick={onToggle}
          className="sidebar-collapsed-btn mb-1"
          title="Expand sidebar"
        >
          <PanelLeft size={18} />
        </button>

        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 text-white font-bold text-sm shadow-sm"
          style={{
            background: 'linear-gradient(145deg, var(--accent-primary) 0%, var(--accent-primary-hover) 100%)',
          }}
          title={currentWorkspace?.name}
        >
          {currentWorkspace?.name?.charAt(0)?.toUpperCase() || 'W'}
        </div>

        <Link
          href={`/${workspaceId}/my-tasks`}
          className={`sidebar-collapsed-btn ${isActive(`/${workspaceId}/my-tasks`) ? 'active' : ''}`}
          title="My Tasks"
        >
          <CheckSquare size={18} />
        </Link>

        <div className="w-8 h-px my-2" style={{ backgroundColor: 'var(--border-default)' }} />

        <div className="flex flex-col items-center gap-1.5 overflow-y-auto max-h-[50vh] w-full">
          {projects.slice(0, 8).map((project) => (
            <Link
              key={project.id}
              href={`/${workspaceId}/projects/${project.id}?view=board`}
              className={`sidebar-collapsed-btn ${isProjectActive(project.id) ? 'active' : ''}`}
              title={project.name}
            >
              <span
                className="w-3 h-3 rounded-md"
                style={{ backgroundColor: project.color }}
              />
            </Link>
          ))}
        </div>

        <div className="mt-auto flex flex-col items-center gap-2 pt-3">
          <Link
            href={`/${workspaceId}/settings`}
            className={`sidebar-collapsed-btn ${pathname.startsWith(`/${workspaceId}/settings`) ? 'active' : ''}`}
            title="Settings"
          >
            <Settings size={18} />
          </Link>
          {user && (
            <Avatar userId={user.uid} name={user.displayName || user.email || '?'} size="sm" />
          )}
        </div>
      </aside>
    );
  }

  return (
    <aside className="sidebar" style={{ width: 'var(--sidebar-width)' }}>
      {/* Brand + workspace */}
      <div className="relative px-3 pt-4 pb-3" ref={wsMenuRef}>
        <div className="flex items-center gap-2 mb-3 px-1">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0"
            style={{
              background: 'linear-gradient(145deg, var(--accent-primary) 0%, var(--accent-primary-hover) 100%)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="text-sm font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Waypoint
          </span>
          <button
            onClick={onToggle}
            className="sidebar-icon-btn ml-auto"
            title="Collapse sidebar"
          >
            <PanelLeftClose size={15} />
          </button>
        </div>

        <button
          onClick={() => {
            setShowWsSwitcher((v) => !v);
            setShowUserMenu(false);
          }}
          className={`sidebar-ws-btn ${showWsSwitcher ? 'open' : ''}`}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
            style={{
              background: 'linear-gradient(145deg, var(--accent-primary) 0%, var(--accent-primary-hover) 100%)',
            }}
          >
            {currentWorkspace?.name?.charAt(0)?.toUpperCase() || 'W'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13.5px] font-semibold truncate leading-tight" style={{ color: 'var(--text-primary)' }}>
              {currentWorkspace?.name || 'Workspace'}
            </div>
            <div className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-tertiary)' }}>
              {currentWorkspace?.planTier || 'Starter'} plan
            </div>
          </div>
          <ChevronDown
            size={15}
            className="shrink-0 transition-transform"
            style={{
              color: 'var(--text-tertiary)',
              transform: showWsSwitcher ? 'rotate(180deg)' : 'none',
            }}
          />
        </button>

        {showWsSwitcher && (
          <div className="sidebar-dropdown left-3 right-3 top-full mt-2">
            <div className="px-3 pt-3 pb-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
                Workspaces
              </div>
            </div>
            <div className="p-1.5 space-y-0.5 max-h-56 overflow-y-auto">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    setCurrentWorkspaceId(ws.id);
                    router.push(`/${ws.id}/my-tasks`);
                    setShowWsSwitcher(false);
                  }}
                  className={`sidebar-dropdown-item ${ws.id === workspaceId ? 'active' : ''}`}
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-bold text-[11px] shrink-0"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    {ws.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <span className="truncate flex-1 font-medium">{ws.name}</span>
                  {ws.id === workspaceId && <Check size={14} />}
                </button>
              ))}
            </div>
            <div className="border-t p-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
              <button
                onClick={() => {
                  setShowWsSwitcher(false);
                  router.push('/onboarding');
                }}
                className="sidebar-dropdown-item"
              >
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--bg-surface-hover)', color: 'var(--text-secondary)' }}
                >
                  <Plus size={14} />
                </span>
                <span className="font-medium">Create workspace</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 pb-3">
        <div className="space-y-1">
          <Link
            href={`/${workspaceId}/my-tasks`}
            className={`sidebar-nav-item ${isActive(`/${workspaceId}/my-tasks`) ? 'active' : ''}`}
          >
            <CheckSquare size={16} strokeWidth={2} />
            <span className="flex-1">My Tasks</span>
          </Link>
        </div>

        <div className="sidebar-section-label">
          <span>Projects</span>
          <button
            onClick={onCreateProject}
            className="sidebar-icon-btn"
            title="New project"
          >
            <Plus size={14} />
          </button>
        </div>

        {projectsLoading ? (
          <ProjectListSkeleton />
        ) : (
          <div className="space-y-0.5">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/${workspaceId}/projects/${project.id}?view=board`}
                className={`sidebar-project-item ${isProjectActive(project.id) ? 'active' : ''}`}
              >
                <span
                  className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${project.color}22` }}
                >
                  <span
                    className="w-2 h-2 rounded-[3px]"
                    style={{ backgroundColor: project.color }}
                  />
                </span>
                <span className="truncate flex-1">{project.name}</span>
              </Link>
            ))}

            {projects.length === 0 && (
              <button
                onClick={onCreateProject}
                className="sidebar-project-item"
                style={{ color: 'var(--text-tertiary)', border: '1px dashed var(--border-default)' }}
              >
                <Plus size={14} />
                New project
              </button>
            )}
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-3 pt-2 space-y-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <Link
          href={`/${workspaceId}/settings`}
          className={`sidebar-nav-item ${pathname.startsWith(`/${workspaceId}/settings`) ? 'active' : ''}`}
        >
          <Settings size={16} />
          Settings
        </Link>
        <Link
          href={`/${workspaceId}/billing`}
          className={`sidebar-nav-item ${isActive(`/${workspaceId}/billing`) ? 'active' : ''}`}
        >
          <CreditCard size={16} />
          Billing
        </Link>

        <div className="relative pt-1" ref={userMenuRef}>
          <button
            onClick={() => {
              setShowUserMenu((v) => !v);
              setShowWsSwitcher(false);
            }}
            className={`sidebar-user-card ${showUserMenu ? 'open' : ''}`}
          >
            {user && (
              <Avatar userId={user.uid} name={user.displayName || user.email || '?'} size="sm" />
            )}
            <div className="min-w-0 text-left flex-1">
              <div className="text-[13px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                {user?.displayName || 'User'}
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-tertiary)' }}>
                {user?.email}
              </div>
            </div>
            <ChevronDown
              size={14}
              style={{
                color: 'var(--text-tertiary)',
                transform: showUserMenu ? 'rotate(180deg)' : 'none',
                transition: 'transform 150ms ease',
              }}
            />
          </button>

          {showUserMenu && (
            <div className="sidebar-dropdown left-0 right-0 bottom-full mb-2">
              <div className="p-1.5 space-y-0.5">
                <Link
                  href={`/${workspaceId}/account`}
                  className="sidebar-dropdown-item"
                  onClick={() => setShowUserMenu(false)}
                >
                  <User size={15} />
                  Edit profile
                </Link>
                <button onClick={handleSignOut} className="sidebar-dropdown-item" style={{ color: 'var(--color-danger)' }}>
                  <LogOut size={15} />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
