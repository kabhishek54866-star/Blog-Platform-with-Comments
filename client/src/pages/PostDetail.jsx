/**
 * Post Detail Page
 * 
 * Displays a single blog post with full content, author info,
 * and a comment section. Owner sees edit/delete buttons.
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { postsAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  async function fetchPost() {
    setIsLoading(true);
    try {
      const res = await postsAPI.getById(id);
      setPost(res.data.post);
    } catch (err) {
      setError(err.response?.status === 404 ? 'Post not found' : 'Failed to load post');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) return;

    setDeleteLoading(true);
    try {
      await postsAPI.delete(id);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete post');
      setDeleteLoading(false);
    }
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr + 'Z');
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function getReadingTime(content) {
    const words = content.split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} min read`;
  }

  // Render content with basic paragraph support
  function renderContent(content) {
    return content.split('\n').map((paragraph, idx) => {
      if (paragraph.trim() === '') return <br key={idx} />;
      return <p key={idx} className="post-detail__paragraph">{paragraph}</p>;
    });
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

  if (error) {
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

  const isOwner = isAuthenticated && user?.id === post?.user_id;

  return (
    <div className="page post-detail-page">
      <article className="post-detail container">
        {/* Back link */}
        <Link to="/" className="post-detail__back">
          ← Back to all posts
        </Link>

        {/* Post header */}
        <header className="post-detail__header">
          <h1 className="post-detail__title" id="post-title">{post.title}</h1>

          <div className="post-detail__meta">
            <div className="post-detail__author">
              <span className="post-detail__avatar">
                {post.author_name?.charAt(0).toUpperCase()}
              </span>
              <div>
                <span className="post-detail__author-name">{post.author_name}</span>
                <span className="post-detail__date">
                  {formatDate(post.created_at)} · {getReadingTime(post.content)}
                </span>
              </div>
            </div>

            {/* Owner actions */}
            {isOwner && (
              <div className="post-detail__actions">
                <Link
                  to={`/edit/${post.id}`}
                  className="btn btn-secondary btn-sm"
                  id="edit-post-btn"
                >
                  ✏️ Edit
                </Link>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={handleDelete}
                  disabled={deleteLoading}
                  id="delete-post-btn"
                >
                  {deleteLoading ? <span className="spinner" /> : '🗑️ Delete'}
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Post content */}
        <div className="post-detail__body glass">
          {renderContent(post.content)}
        </div>

        {/* Updated notice */}
        {post.updated_at !== post.created_at && (
          <p className="post-detail__updated">
            Last updated: {formatDate(post.updated_at)}
          </p>
        )}

        {/* Comments */}
        <CommentSection postId={post.id} />
      </article>
    </div>
  );
}
