/**
 * Home Page
 * 
 * Displays a hero section and a paginated grid of blog post cards.
 * Public page accessible to all users.
 */

import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { postsAPI } from '../api';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();

  const currentPage = parseInt(searchParams.get('page')) || 1;

  useEffect(() => {
    fetchPosts(currentPage);
  }, [currentPage]);

  async function fetchPosts(page) {
    setIsLoading(true);
    setError('');
    try {
      const res = await postsAPI.getAll(page, 6);
      setPosts(res.data.posts);
      setPagination(res.data.pagination);
    } catch (err) {
      setError('Failed to load posts. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  function handlePageChange(page) {
    setSearchParams({ page: page.toString() });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="page home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero__inner container">
          <div className="hero__content">
            <h1 className="hero__title">
              Where Ideas Come<br />
              <span className="gradient-text">To Life</span>
            </h1>
            <p className="hero__subtitle">
              Discover thoughtful stories, insights, and perspectives from writers around the world. 
              Share your voice and join the conversation.
            </p>
            {!isAuthenticated && (
              <div className="hero__actions">
                <a href="/register" className="btn btn-primary btn-lg" id="hero-cta">
                  Start Writing Today
                </a>
                <a href="#posts" className="btn btn-secondary btn-lg">
                  Explore Posts
                </a>
              </div>
            )}
            {isAuthenticated && (
              <div className="hero__actions">
                <a href="/create" className="btn btn-primary btn-lg" id="hero-cta-auth">
                  Write a Post
                </a>
              </div>
            )}
          </div>

          {/* Decorative elements */}
          <div className="hero__decoration">
            <div className="hero__orb hero__orb--1" />
            <div className="hero__orb hero__orb--2" />
            <div className="hero__orb hero__orb--3" />
          </div>
        </div>
      </section>

      {/* Posts Grid Section */}
      <section className="posts-section container" id="posts">
        <div className="posts-section__header">
          <h2 className="posts-section__title">Latest Posts</h2>
          <p className="posts-section__subtitle">
            {pagination.total 
              ? `${pagination.total} ${pagination.total === 1 ? 'story' : 'stories'} shared`
              : 'No posts yet'}
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {isLoading ? (
          <div className="loading-container">
            <div className="spinner spinner-lg" />
            <span>Loading posts...</span>
          </div>
        ) : posts.length === 0 ? (
          <div className="posts-section__empty">
            <div className="posts-section__empty-icon">📝</div>
            <h3>No posts yet</h3>
            <p>Be the first to share something amazing!</p>
            {isAuthenticated && (
              <a href="/create" className="btn btn-primary">Write your first post</a>
            )}
          </div>
        ) : (
          <>
            <div className="posts-grid">
              {posts.map((post, index) => (
                <PostCard key={post.id} post={post} index={index} />
              ))}
            </div>

            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>
    </div>
  );
}
