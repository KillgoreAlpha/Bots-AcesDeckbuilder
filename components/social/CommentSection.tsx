import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import Comment from './Comment';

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

interface CommentsResponse {
  comments: CommentData[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

interface CommentSectionProps {
  deckId: string;
}

const CommentSection: React.FC<CommentSectionProps> = ({ deckId }) => {
  const { data: session, status } = useSession();
  const [comments, setComments] = useState<CommentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });

  // Stable across re-renders unless deckId/page/limit actually change, so it
  // doesn't defeat memoization on handlers that call it (see handleEditComment
  // / handleDeleteComment below).
  const fetchComments = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/decks/${deckId}/comments?page=${pagination.page}&limit=${pagination.limit}`);

      if (!response.ok) {
        throw new Error('Failed to fetch comments');
      }

      const data: CommentsResponse = await response.json();
      setComments(data.comments);
      setPagination(data.pagination);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [deckId, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleSubmitComment = async () => {
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/decks/${deckId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          comment: newComment.trim(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to post comment');
      }

      const createdComment = await response.json();
      setComments([createdComment, ...comments]);
      setNewComment('');
      setPagination({ ...pagination, total: pagination.total + 1 });
    } catch (err) {
      window.bus.publish('alert', { type: 'error', message: err instanceof Error ? err.message : 'Failed to post comment' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitReply = async (parentCommentId: number) => {
    if (!replyText.trim() || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/decks/${deckId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          comment: replyText.trim(),
          parentCommentId,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to post reply');
      }

      // Refresh comments to show the new reply
      await fetchComments();
      setReplyText('');
      setReplyingTo(null);
    } catch (err) {
      window.bus.publish('alert', { type: 'error', message: err instanceof Error ? err.message : 'Failed to post reply' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Memoized so their identity is stable across re-renders (e.g. typing in
  // newComment/replyText) — passed into Comment, which is React.memo'd below,
  // so a stable reference here is what lets memo actually skip re-rendering
  // the (potentially deep) comment tree on unrelated CommentSection renders.
  const handleEditComment = useCallback(async (commentId: number, newText: string) => {
    try {
      const response = await fetch(`/api/decks/${deckId}/comments`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          commentId,
          comment: newText,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to edit comment');
      }

      // Refresh comments to show the edit
      await fetchComments();
    } catch (err) {
      window.bus.publish('alert', { type: 'error', message: err instanceof Error ? err.message : 'Failed to edit comment' });
    }
  }, [deckId, fetchComments]);

  const handleDeleteComment = useCallback(async (commentId: number) => {
    try {
      const response = await fetch(`/api/decks/${deckId}/comments`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          commentId,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete comment');
      }

      // Refresh comments to reflect deletion
      await fetchComments();
    } catch (err) {
      window.bus.publish('alert', { type: 'error', message: err instanceof Error ? err.message : 'Failed to delete comment' });
    }
  }, [deckId, fetchComments]);

  const handleReply = useCallback((commentId: number) => setReplyingTo(commentId), []);

  if (loading && comments.length === 0) {
    return (
      <div className="bg-cs-panel rounded-lg shadow p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-cs-raised rounded w-1/4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-cs-raised rounded"></div>
            <div className="h-3 bg-cs-raised rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-cs-panel rounded-lg shadow p-6">
        <p className="text-red-600">Error loading comments: {error}</p>
      </div>
    );
  }

  return (
    <div className="bg-cs-surface rounded-lg shadow p-6">
      {/* Header */}
      <h3 className="text-xl font-bold text-cs-fg mb-6">
        Comments ({pagination.total})
      </h3>

      {/* New Comment Form */}
      {status === 'authenticated' ? (
        <div className="mb-6">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="w-full p-3 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none bg-cs-surface text-cs-fg"
            rows={3}
            maxLength={2000}
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-sm text-cs-dim">
              {newComment.length}/2000
            </span>
            <button
              onClick={handleSubmitComment}
              disabled={!newComment.trim() || isSubmitting}
              className="px-4 py-2 bg-cs-blue text-white font-medium rounded-lg hover:bg-cs-blue disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mb-6 p-4 bg-cs-panel rounded-lg">
          <p className="text-cs-ghost text-center">
            Please <button className="text-cs-blue hover:underline font-medium">sign in</button> to comment
          </p>
        </div>
      )}

      {/* Comments List */}
      {comments.length === 0 ? (
        <div className="text-center py-8 text-cs-dim">
          No comments yet. Be the first to comment!
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id}>
              <Comment
                comment={comment}
                onReply={handleReply}
                onEdit={handleEditComment}
                onDelete={handleDeleteComment}
              />
              
              {/* Reply Form */}
              {replyingTo === comment.id && status === 'authenticated' && (
                <div className="ml-12 mt-3">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply..."
                    className="w-full p-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none bg-cs-surface text-cs-fg"
                    rows={2}
                    maxLength={2000}
                    autoFocus
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleSubmitReply(comment.id)}
                      disabled={!replyText.trim() || isSubmitting}
                      className="px-3 py-1 bg-cs-blue text-white text-sm font-medium rounded hover:bg-cs-blue disabled:opacity-50"
                    >
                      {isSubmitting ? 'Posting...' : 'Reply'}
                    </button>
                    <button
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyText('');
                      }}
                      className="px-3 py-1 bg-cs-raised text-cs-ghost text-sm font-medium rounded hover:bg-cs-muted"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6 pt-6 border-t">
          <button
            onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
            disabled={pagination.page === 1}
            className="px-4 py-2 bg-cs-raised text-cs-ghost rounded hover:bg-cs-muted disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="text-cs-ghost">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
            disabled={pagination.page === pagination.pages}
            className="px-4 py-2 bg-cs-raised text-cs-ghost rounded hover:bg-cs-muted disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default CommentSection;
