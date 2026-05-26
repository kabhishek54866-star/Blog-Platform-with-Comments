/**
 * Edit Post Page
 * 
 * Protected page for editing an existing blog post.
 * Only the post owner can access this page.
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { postsAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import PostForm from '../components/PostForm';

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPost();
  }, [id]);

  async function fetchPost() {
    try {
      const res = await postsAPI.getById(id);
      const fetchedPost = res.data.post;

      // Check ownership
      if (fetchedPost.user_id !== user?.id) {
        navigate('/', { replace: true });
        return;
      }

      setPost(fetchedPost);
    } catch (err) {
      setError('Post not found');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(data) {
    setIsSaving(true);
    setError('');
    try {
      await postsAPI.update(id, data);
      navigate(`/posts/${id}`);
    } catch (err) {
      setError(
        err.response?.data?.error
        || err.response?.data?.errors?.[0]?.msg
        || 'Failed to update post'
      );
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="page">
        <div className="loading-container" style={{ minHeight: '60vh' }}>
          <div className="spinner spinner-lg" />
          <span>Loading post...</span>
        </div>
      </div>
    );
  }

  if (error && !post) {
    return (
      <div className="page">
        <div className="container" style={{ paddingTop: 'var(--space-3xl)', textAlign: 'center' }}>
          <div className="alert alert-error" style={{ maxWidth: '500px', margin: '0 auto' }}>
            {error}
          </div>
          <Link to="/" className="btn btn-secondary" style={{ marginTop: 'var(--space-lg)' }}>
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="form-page container">
        <div className="form-page__card glass">
          <div className="form-page__header">
            <h1 className="form-page__title">
              Edit <span className="gradient-text">Post</span>
            </h1>
            <p className="form-page__subtitle">
              Update your article below
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <PostForm
            initialData={post}
            onSubmit={handleSubmit}
            isLoading={isSaving}
            submitLabel="Update Post"
          />
        </div>
      </div>
    </div>
  );
}
