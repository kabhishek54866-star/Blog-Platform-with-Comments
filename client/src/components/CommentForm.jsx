/**
 * CommentForm Component
 * 
 * Inline form for adding or editing comments.
 * Features auto-expanding textarea and submit animation.
 */

import { useState, useEffect, useRef } from 'react';

export default function CommentForm({ initialValue = '', onSubmit, onCancel, isLoading, isEditing = false }) {
  const [body, setBody] = useState(initialValue);
  const textareaRef = useRef(null);

  useEffect(() => {
    setBody(initialValue);
  }, [initialValue]);

  // Auto-focus when editing
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  function handleSubmit(e) {
    e.preventDefault();
    if (body.trim()) {
      onSubmit(body.trim());
      if (!isEditing) setBody(''); // Clear only for new comments
    }
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <textarea
        ref={textareaRef}
        className="form-textarea comment-form__input"
        placeholder="Write a comment..."
        value={body}
        onChange={(e) => setBody(e.target.value)}
        disabled={isLoading}
        rows={3}
        maxLength={2000}
        id={isEditing ? 'edit-comment-input' : 'new-comment-input'}
      />
      <div className="comment-form__actions">
        {isEditing && onCancel && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="btn btn-primary btn-sm"
          disabled={isLoading || !body.trim()}
          id={isEditing ? 'update-comment-btn' : 'submit-comment-btn'}
        >
          {isLoading ? (
            <span className="spinner" />
          ) : isEditing ? (
            'Update'
          ) : (
            'Comment'
          )}
        </button>
      </div>
    </form>
  );
}
