/**
 * Create Post Page
 * 
 * Protected page for creating new blog posts.
 * Uses the reusable PostForm component.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsAPI } from '../api';
import PostForm from '../components/PostForm';

export default function CreatePost() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(data) {
    setIsLoading(true);
    setError('');
    try {
      const res = await postsAPI.create(data);
      navigate(`/posts/${res.data.post.id}`);
    } catch (err) {
      setError(
        err.response?.data?.error
        || err.response?.data?.errors?.[0]?.msg
        || 'Failed to create post'
      );
      setIsLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="form-page container">
        <div className="form-page__card glass">
          <div className="form-page__header">
            <h1 className="form-page__title">
              Create a <span className="gradient-text">New Post</span>
            </h1>
            <p className="form-page__subtitle">
              Share your thoughts with the world
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <PostForm
            onSubmit={handleSubmit}
            isLoading={isLoading}
            submitLabel="Publish Post"
          />
        </div>
      </div>
    </div>
  );
}
