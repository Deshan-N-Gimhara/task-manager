import { Timestamp } from 'firebase/firestore';

// ── Roles & Permissions ──────────────────────────────────────────────

export type Role = 'owner' | 'admin' | 'member';

export type Priority = 'none' | 'low' | 'medium' | 'high' | 'urgent';

// ── Status ───────────────────────────────────────────────────────────

export interface StatusColumn {
  id: string;
  name: string;
  color: string;
}

export const DEFAULT_STATUSES: StatusColumn[] = [
  { id: 'todo', name: 'To Do', color: '#3B82F6' },
  { id: 'in_progress', name: 'In Progress', color: '#F59E0B' },
  { id: 'done', name: 'Done', color: '#10B981' },
];

// ── Workspace ────────────────────────────────────────────────────────

export interface Workspace {
  id: string;
  name: string;
  planTier: string;
  createdAt: Timestamp;
  ownerId: string;
}

// ── Member ───────────────────────────────────────────────────────────

export interface Member {
  id: string; // userId (doc id)
  userId?: string; // same as id — used for collectionGroup queries
  role: Role;
  displayName: string;
  email: string;
  avatarColor: string;
  joinedAt: Timestamp;
}

// ── Invite Link ──────────────────────────────────────────────────────

export interface InviteLink {
  id: string;
  createdBy: string;
  createdAt: Timestamp;
  expiresAt: Timestamp | null;
  revoked: boolean;
}

// ── Project ──────────────────────────────────────────────────────────

export interface Project {
  id: string;
  name: string;
  key: string;
  description: string;
  color: string;
  archived: boolean;
  createdAt: Timestamp;
  createdBy: string;
  taskCounter: number;
  statuses: StatusColumn[];
}

// ── Subtask ──────────────────────────────────────────────────────────

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

// ── Task ─────────────────────────────────────────────────────────────

export interface Task {
  id: string;
  displayId: string;
  title: string;
  description: string;
  status: string;
  order: number;
  assigneeId: string | null;
  priority: Priority;
  labels: string[];
  dueDate: Timestamp | null;
  createdAt: Timestamp;
  createdBy: string;
  updatedAt: Timestamp;
  subtasks: Subtask[];
  projectId?: string;   // populated client-side for cross-project views
  projectName?: string; // populated client-side for cross-project views
  projectColor?: string;
}

// ── Comment ──────────────────────────────────────────────────────────

export interface Comment {
  id: string;
  authorId: string;
  text: string;
  createdAt: Timestamp;
}

// ── Activity ─────────────────────────────────────────────────────────

export type ActivityType =
  | 'created'
  | 'status_change'
  | 'assignee_change'
  | 'priority_change'
  | 'comment'
  | 'due_date_change'
  | 'title_change'
  | 'description_change';

export interface Activity {
  id: string;
  type: ActivityType;
  actorId: string;
  meta: Record<string, unknown>;
  createdAt: Timestamp;
}

// ── Filter & Sort ────────────────────────────────────────────────────

export interface TaskFilters {
  assigneeId?: string | null;
  priority?: Priority | null;
  label?: string | null;
  dueDateFrom?: Date | null;
  dueDateTo?: Date | null;
  status?: string | null;
}

export type SortField = 'dueDate' | 'priority' | 'createdAt' | 'order';
export type SortDirection = 'asc' | 'desc';

export interface TaskSort {
  field: SortField;
  direction: SortDirection;
}

// ── Avatar Colors ────────────────────────────────────────────────────

export const AVATAR_COLORS = [
  '#EF4444', '#F97316', '#F59E0B', '#84CC16',
  '#10B981', '#06B6D4', '#3B82F6', '#6366F1',
  '#8B5CF6', '#A855F7', '#EC4899', '#F43F5E',
];

export const PROJECT_COLORS = [
  '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899',
  '#EF4444', '#F97316', '#F59E0B', '#10B981',
  '#06B6D4', '#84CC16',
];

// ── Helpers ──────────────────────────────────────────────────────────

export function getAvatarColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function generateProjectKey(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 4);
}
