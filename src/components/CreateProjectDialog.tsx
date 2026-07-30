'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { createProject } from '@/lib/firestore';
import { PROJECT_COLORS, generateProjectKey } from '@/types';
import { X, Check } from 'lucide-react';
import { toast } from 'sonner';

interface CreateProjectDialogProps {
  workspaceId: string;
  open: boolean;
  onClose: () => void;
  onCreated?: (projectId: string) => void;
}

export function CreateProjectDialog({ workspaceId, open, onClose, onCreated }: CreateProjectDialogProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0]);
  const [loading, setLoading] = useState(false);

  const derivedKey = generateProjectKey(name);

  useEffect(() => {
    if (open) {
      setName('');
      setDescription('');
      setColor(PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)]);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !user) return;

    setLoading(true);
    try {
      const projectId = await createProject(workspaceId, {
        name: name.trim(),
        description: description.trim(),
        color,
        createdBy: user.uid,
      });
      toast.success('Project created!');
      onCreated?.(projectId);
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create project';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ui-modal-overlay animate-fade-in" onClick={onClose}>
      <div
        className="ui-modal max-w-md animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ui-modal-header">
          <div>
            <h2 className="ui-modal-title">New Project</h2>
            <p className="ui-modal-subtitle">Organize related tasks in one place</p>
          </div>
          <button type="button" onClick={onClose} className="ui-icon-btn" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="ui-modal-body space-y-5">
            <div className="ui-field">
              <label className="ui-label">Project name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Website Redesign"
                className="ui-input"
                autoFocus
                required
              />
              {name && (
                <p className="ui-field-hint">
                  Project key:{' '}
                  <span className="font-mono font-medium" style={{ color: 'var(--text-secondary)' }}>
                    {derivedKey}
                  </span>
                </p>
              )}
            </div>

            <div className="ui-field">
              <label className="ui-label">
                Description <span style={{ color: 'var(--text-tertiary)', fontWeight: 500 }}>(optional)</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this project about?"
                rows={3}
                className="ui-textarea"
              />
            </div>

            <div className="ui-field">
              <label className="ui-label">Color</label>
              <div className="flex flex-wrap gap-2.5">
                {PROJECT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                    style={{
                      backgroundColor: c,
                      boxShadow: color === c ? `0 0 0 3px var(--bg-surface), 0 0 0 5px ${c}` : 'none',
                    }}
                    aria-label={`Select color ${c}`}
                  >
                    {color === c && <Check size={14} className="text-white" />}
                  </button>
                ))}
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
              disabled={loading || !name.trim()}
              className="ui-control ui-btn-primary disabled:opacity-50 min-w-[136px]"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Create project'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
