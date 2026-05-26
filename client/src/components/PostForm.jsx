/**
 * PostForm Component
 * 
 * Reusable form for creating and editing blog posts.
 * Features styled inputs with validation feedback.
 */

import { useState, useEffect } from 'react';

export default function PostForm({ initialData, onSubmit, isLoading, submitLabel = 'Publish Post' }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState({});

  // Populate form with initial data (for editing)
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setContent(initialData.content || '');
    }
  }, [initialData]);

  function validate() {
    const newErrors = {};
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    } else if (title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }
    if (!content.trim()) {
      newErrors.content = 'Content is required';
    } else if (content.trim().length < 10) {
      newErrors.content = 'Content must be at least 10 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (validate()) {
      onSubmit({ title: title.trim(), content: content.trim() });
    }
  }

  return (
    <form className="post-form" onSubmit={handleSubmit} id="post-form">
      <div className="form-group">
        <label className="form-label" htmlFor="post-title">
          Title
        </label>
        <input
          type="text"
          id="post-title"
          className={`form-input ${errors.title ? 'form-input--error' : ''}`}
          placeholder="Enter an engaging title..."
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors({ ...errors, title: '' });
          }}
          disabled={isLoading}
          maxLength={200}
        />
        {errors.title && <p className="form-error">{errors.title}</p>}
        <div className="form-hint">{title.length}/200 characters</div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="post-content">
          Content
        </label>
        <textarea
          id="post-content"
          className={`form-textarea ${errors.content ? 'form-input--error' : ''}`}
          placeholder="Share your thoughts..."
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (errors.content) setErrors({ ...errors, content: '' });
          }}
          disabled={isLoading}
          rows={12}
        />
        {errors.content && <p className="form-error">{errors.content}</p>}
      </div>

      <div className="post-form__actions">
        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={isLoading}
          id="submit-post-btn"
        >
          {isLoading ? (
            <>
              <span className="spinner" />
              Publishing...
            </>
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  );
}
