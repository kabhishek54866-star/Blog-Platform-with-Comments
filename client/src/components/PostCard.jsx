/**
 * PostCard Component
 * 
 * Glassmorphic card displaying a blog post preview.
 * Features hover lift effect, gradient accent, and smooth transitions.
 */

import { Link } from 'react-router-dom';

export default function PostCard({ post, index = 0 }) {
  // Format date to a readable string
  function formatDate(dateStr) {
    const date = new Date(dateStr + 'Z');
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  // Truncate content to a preview
  function getExcerpt(content, maxLength = 150) {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength).trim() + '...';
  }

  // Calculate reading time (avg 200 words/min)
  function getReadingTime(content) {
    const words = content.split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} min read`;
  }

  return (
    <Link
      to={`/posts/${post.id}`}
      className="post-card"
      style={{ animationDelay: `${index * 0.1}s` }}
      id={`post-card-${post.id}`}
    >
      {/* Gradient accent bar */}
      <div className="post-card__accent" />

      <div className="post-card__content">
        {/* Meta info */}
        <div className="post-card__meta">
          <div className="post-card__author">
            <span className="post-card__avatar">
              {post.author_name?.charAt(0).toUpperCase()}
            </span>
            <span>{post.author_name}</span>
          </div>
          <span className="post-card__date">{formatDate(post.created_at)}</span>
        </div>

        {/* Title */}
        <h2 className="post-card__title">{post.title}</h2>

        {/* Excerpt */}
        <p className="post-card__excerpt">{getExcerpt(post.content)}</p>

        {/* Footer */}
        <div className="post-card__footer">
          <span className="post-card__reading-time">
            📖 {getReadingTime(post.content)}
          </span>
          <span className="post-card__read-more">
            Read more →
          </span>
        </div>
      </div>
    </Link>
  );
}
