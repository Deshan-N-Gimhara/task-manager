'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { createTask } from '@/lib/firestore';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import type { StatusColumn, Member, Priority } from '@/types';

interface CreateTaskDialogProps {
  workspaceId: string;
  projectId: string;
  statuses: StatusColumn[];
  members: Member[];
  defaultStatus?: string;
  open: boolean;
  onClose: () => void;
}

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export function CreateTaskDialog({
  workspaceId,
  projectId,
  statuses,
  members,
  defaultStatus,
  open,
  onClose,
}: CreateTaskDialogProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState(defaultStatus || statuses[0]?.id || 'todo');
  const [assigneeId, setAssigneeId] = useState<string | null>(null);
  const [priority, setPriority] = useState<Priority>('none');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !user) return;

    setLoading(true);
    try {
      await createTask(workspaceId, projectId, {
        title: title.trim(),
        description: description.trim(),
        status,
        assigneeId,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
        createdBy: user.uid,
      });
      toast.success('Task created!');
      setTitle('');
      setDescription('');
      setAssigneeId(null);
      setPriority('none');
      setDueDate('');
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create task';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ui-modal-overlay animate-fade-in" onClick={onClose}>
      <div
        className="ui-modal max-w-lg animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ui-modal-header">
          <div>
            <h2 className="ui-modal-title">New Task</h2>
            <p className="ui-modal-subtitle">Add work to this project</p>
          </div>
          <button type="button" onClick={onClose} className="ui-icon-btn" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="ui-modal-body space-y-5">
            <div className="ui-field">
              <label className="ui-label">Task title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                className="ui-input"
                autoFocus
                required
              />
            </div>

            <div className="ui-field">
              <label className="ui-label">
                Description <span style={{ color: 'var(--text-tertiary)', fontWeight: 500 }}>(optional)</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add more details..."
                rows={3}
                className="ui-textarea"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="ui-field">
                <label className="ui-label">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="ui-select"
                >
                  {statuses.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="ui-field">
                <label className="ui-label">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="ui-select"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div className="ui-field">
                <label className="ui-label">Assignee</label>
                <select
                  value={assigneeId || ''}
                  onChange={(e) => setAssigneeId(e.target.value || null)}
                  className="ui-select"
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.displayName}</option>
                  ))}
                </select>
              </div>

              <div className="ui-field">
                <label className="ui-label">Due date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="ui-input"
                />
              </div>
            </div>
          </div>

          <div className="ui-modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="ui-control ui-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="ui-control ui-btn-primary disabled:opacity-50 min-w-[128px]"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Create task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
