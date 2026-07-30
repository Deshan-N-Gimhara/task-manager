'use client';

import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { addComment } from '@/lib/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar } from '@/components/ui/Avatar';
import { formatDistanceToNow } from 'date-fns';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import type { Comment, Member } from '@/types';

interface TaskCommentsProps {
  workspaceId: string;
  projectId: string;
  taskId: string;
  members: Member[];
}

export function TaskComments({ workspaceId, projectId, taskId, members }: TaskCommentsProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!taskId) return;

    const q = query(
      collection(db, 'workspaces', workspaceId, 'projects', projectId, 'tasks', taskId, 'comments'),
      orderBy('createdAt', 'asc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      setComments(
        snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Comment))
      );
    });

    return unsub;
  }, [workspaceId, projectId, taskId]);

  const getMember = (userId: string) => members.find((m) => m.id === userId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    setLoading(true);
    try {
      await addComment(workspaceId, projectId, taskId, user.uid, newComment.trim());
      setNewComment('');
    } catch {
      toast.error('Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="space-y-2.5 mb-4">
        {comments.map((comment) => {
          const author = getMember(comment.authorId);
          return (
            <div key={comment.id} className="task-comment">
              <Avatar
                userId={comment.authorId}
                name={author?.displayName || 'User'}
                color={author?.avatarColor}
                size="sm"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {author?.displayName || 'Unknown'}
                  </span>
                  {comment.createdAt && (
                    <span className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
                      {formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true })}
                    </span>
                  )}
                </div>
                <p className="text-sm mt-1 whitespace-pre-wrap leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {comment.text}
                </p>
              </div>
            </div>
          );
        })}

        {comments.length === 0 && (
          <div
            className="rounded-xl border border-dashed px-4 py-6 text-center text-sm"
            style={{ borderColor: 'var(--border-default)', color: 'var(--text-tertiary)' }}
          >
            No comments yet. Start the conversation.
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          rows={3}
          className="ui-textarea !min-h-[84px]"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              handleSubmit(e);
            }
          }}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
            ⌘/Ctrl + Enter to send
          </span>
          <button
            type="submit"
            disabled={loading || !newComment.trim()}
            className="ui-control ui-btn-primary disabled:opacity-40"
          >
            <Send size={14} />
            Comment
          </button>
        </div>
      </form>
    </div>
  );
}
