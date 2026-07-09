import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { parseErrorMessage } from '../../lib/adminApi';

interface CommentUser {
  id: string;
  name: string | null;
  image: string | null;
}

interface CommentData {
  id: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  user: CommentUser;
  replies?: CommentData[];
}

interface CommentProps {
  comment: CommentData;
  onReply?: (commentId: number) => void;
  onEdit?: (commentId: number, newText: string) => void;
  onDelete?: (commentId: number) => void;
  level?: number;
}

const Comment: React.FC<CommentProps> = ({
  comment,
  onReply,
  onEdit,
  onDelete,
  level = 0,
}) => {
  const { data: session } = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.comment);
  const [showReplies, setShowReplies] = useState(true);
  const [confirmMode, setConfirmMode] = useState<'delete' | 'admin-delete' | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isOwner = session?.user?.id === comment.user.id;
  const isAdmin = session?.user?.isAdmin;
  const userImage = comment.user.image || `https://api.dicebear.com/9.x/adventurer/svg?seed=${comment.user.id}`;

  const handleSaveEdit = () => {
    if (onEdit && editText.trim() !== comment.comment) {
      onEdit(comment.id, editText.trim());
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditText(comment.comment);
    setIsEditing(false);
  };

  const confirmDelete = () => {
    onDelete?.(comment.id);
    setConfirmMode(null);
  };

  const confirmAdminDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/comments/${comment.id}`, { method: 'DELETE' });
      if (!res.ok) {
        window.bus.publish('alert', { type: 'error', message: await parseErrorMessage(res) });
        return;
      }
      onDelete?.(comment.id);
    } finally {
      setIsDeleting(false);
      setConfirmMode(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const maxNestingLevel = 2; // Limit reply nesting
  const canReply = level < maxNestingLevel;

  return (
    <div className={`${level > 0 ? 'ml-8 mt-3' : 'mt-4'}`}>
      <div className="flex gap-3">
        {/* User Avatar */}
        <div className="shrink-0">
          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-cs-raised">
            <Image
              src={userImage}
              alt={comment.user.name || 'User'}
              fill
              style={{ objectFit: "cover" }}
            />
          </div>
        </div>

        {/* Comment Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-cs-fg">
              {comment.user.name || 'Anonymous'}
            </span>
            <span className="text-cs-dim text-sm">•</span>
            <span className="text-cs-dim text-sm">
              {formatDate(comment.createdAt)}
            </span>
            {comment.createdAt !== comment.updatedAt && (
              <span className="text-cs-dim text-xs italic">(edited)</span>
            )}
          </div>

          {/* Comment Text or Edit Form */}
          {isEditing ? (
            <div className="space-y-2">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full p-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                rows={3}
                maxLength={2000}
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSaveEdit}
                  disabled={!editText.trim()}
                  className="px-3 py-1 bg-cs-blue text-white text-sm font-medium rounded hover:bg-cs-blue disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="px-3 py-1 bg-cs-raised text-cs-ghost text-sm font-medium rounded hover:bg-cs-muted"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="text-cs-fg whitespace-pre-wrap break-words">
              {comment.comment}
            </p>
          )}

          {/* Actions */}
          {!isEditing && (
            <div className="flex items-center gap-4 mt-2">
              {canReply && onReply && (
                <button
                  onClick={() => onReply(comment.id)}
                  className="text-cs-dim text-sm font-medium hover:text-cs-blue"
                >
                  Reply
                </button>
              )}
              {isOwner && onEdit && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-cs-dim text-sm font-medium hover:text-cs-blue"
                >
                  Edit
                </button>
              )}
              {isOwner && onDelete && (
                <button
                  onClick={() => setConfirmMode('delete')}
                  className="text-cs-dim text-sm font-medium hover:text-red-600"
                >
                  Delete
                </button>
              )}
              {isAdmin && (
                <button
                  onClick={() => setConfirmMode('admin-delete')}
                  className="text-xs text-red-400 hover:text-red-300 transition-colors"
                  aria-label="Admin: delete comment"
                >
                  ✕ Admin Delete
                </button>
              )}
            </div>
          )}

          {/* Replies Toggle (if has replies) */}
          {comment.replies && comment.replies.length > 0 && (
            <button
              onClick={() => setShowReplies(!showReplies)}
              className="text-cs-blue text-sm font-medium mt-2 hover:underline"
            >
              {showReplies ? '−' : '+'} {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
            </button>
          )}
        </div>
      </div>

      {/* Nested Replies */}
      {showReplies && comment.replies && comment.replies.length > 0 && (
        <div className="mt-2">
          {comment.replies.map((reply) => (
            <Comment
              key={reply.id}
              comment={reply}
              onReply={onReply}
              onEdit={onEdit}
              onDelete={onDelete}
              level={level + 1}
            />
          ))}
        </div>
      )}

      {confirmMode && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center" onClick={() => setConfirmMode(null)}>
          <div className="bg-cs-panel border border-cs-border rounded-xl p-6 w-full max-w-sm space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-cs-fg font-bold">
              {confirmMode === 'admin-delete' ? 'Admin: Delete this comment?' : 'Delete this comment?'}
            </h3>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmMode(null)}
                className="px-4 py-2 text-sm rounded bg-cs-raised border border-cs-border text-cs-ghost hover:bg-cs-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmMode === 'admin-delete' ? confirmAdminDelete : confirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-sm rounded bg-cs-danger hover:bg-cs-danger/80 text-cs-fg font-medium transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Comment;
