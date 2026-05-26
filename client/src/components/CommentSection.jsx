/**
 * CommentSection Component
 * 
 * Displays a list of comments for a blog post.
 * Allows authenticated users to add, edit, and delete comments.
 */

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { commentsAPI } from '../api';
import CommentForm from './CommentForm';

export default function CommentSection({ postId }) {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  // Fetch comments on mount
  const fetchComments = useCallback(async () => {
    try {
      const res = await commentsAPI.getByPost(postId);
      setComments(res.data.comments);
    } catch (err) {
      setError('Failed to load comments');
    } finally {
      setIsLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  // Add a new comment
  async function handleAddComment(body) {
    setSubmitLoading(true);
    setError('');
    try {
      const res = await commentsAPI.create(postId, { body });
      setComments([...comments, res.data.comment]);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add comment');
    } finally {
      setSubmitLoading(false);
    }
  }

  // Update an existing comment
  async function handleUpdateComment(commentId, body) {
    setSubmitLoading(true);
    setError('');
    try {
      const res = await commentsAPI.update(postId, commentId, { body });
      setComments(comments.map(c => c.id === commentId ? res.data.comment : c));
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update comment');
    } finally {
      setSubmitLoading(false);
    }
  }

  // Delete a comment
  async function handleDeleteComment(commentId) {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await commentsAPI.delete(postId, commentId);
      setComments(comments.filter(c => c.id !== commentId));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete comment');
    }
  }

  // Format date
  function formatDate(dateStr) {
    const date = new Date(dateStr + 'Z');
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  return (
    <section className="comment-section" id="comments">
      <h3 className="comment-section__title">
        💬 Comments {comments.length > 0 && <span className="comment-section__count">{comments.length}</span>}
      </h3>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Comment list */}
      {isLoading ? (
        <div className="loading-container">
          <div className="spinner spinner-lg" />
          <span>Loading comments...</span>
        </div>
      ) : comments.length === 0 ? (
        <div className="comment-section__empty">
          <p>No comments yet. Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="comment-list">
          {comments.map((comment, idx) => (
            <div
              key={comment.id}
              className="comment"
              style={{ animationDelay: `${idx * 0.05}s` }}
              id={`comment-${comment.id}`}
            >
              <div className="comment__header">
                <div className="comment__author">
                  <span className="comment__avatar">
                    {comment.author_name?.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <span className="comment__name">{comment.author_name}</span>
                    <span className="comment__date">{formatDate(comment.created_at)}</span>
                  </div>
                </div>

                {/* Edit/Delete actions for comment owner */}
                {isAuthenticated && user?.id === comment.user_id && (
                  <div className="comment__actions">
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setEditingId(editingId === comment.id ? null : comment.id)}
                      title="Edit comment"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleDeleteComment(comment.id)}
                      title="Delete comment"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>

              {/* Comment body or edit form */}
              {editingId === comment.id ? (
                <CommentForm
                  initialValue={comment.body}
                  onSubmit={(body) => handleUpdateComment(comment.id, body)}
                  onCancel={() => setEditingId(null)}
                  isLoading={submitLoading}
                  isEditing
                />
              ) : (
                <p className="comment__body">{comment.body}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add comment form */}
      {isAuthenticated ? (
        <div className="comment-section__form">
          <CommentForm
            onSubmit={handleAddComment}
            isLoading={submitLoading}
          />
        </div>
      ) : (
        <div className="comment-section__login-prompt">
          <p>
            <a href="/login" className="gradient-text">Log in</a> to join the conversation.
          </p>
        </div>
      )}
    </section>
  );
}
