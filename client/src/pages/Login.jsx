/**
 * Login Page
 * 
 * Authentication form with glassmorphism card design.
 * Redirects to home on successful login.
 */

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading: authLoading, error: authError, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  // Clear errors on mount
  useEffect(() => {
    clearError();
  }, [clearError]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setIsSubmitting(true);
    const result = await login(email.trim(), password);
    if (result.success) {
      navigate('/');
    }
    setIsSubmitting(false);
  }

  return (
    <div className="page auth-page">
      {/* Animated background shapes */}
      <div className="auth-page__bg">
        <div className="auth-page__shape auth-page__shape--1" />
        <div className="auth-page__shape auth-page__shape--2" />
      </div>

      <div className="auth-page__container">
        <div className="auth-card glass">
          <div className="auth-card__header">
            <h1 className="auth-card__title">
              Welcome <span className="gradient-text">Back</span>
            </h1>
            <p className="auth-card__subtitle">
              Sign in to continue your writing journey
            </p>
          </div>

          {authError && <div className="alert alert-error">{authError}</div>}

          <form className="auth-form" onSubmit={handleSubmit} id="login-form">
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email</label>
              <input
                type="email"
                id="login-email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input
                type="password"
                id="login-password"
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg auth-form__submit"
              disabled={isSubmitting || !email.trim() || !password}
              id="login-submit-btn"
            >
              {isSubmitting ? (
                <>
                  <span className="spinner" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="auth-card__footer">
            Don't have an account?{' '}
            <Link to="/register" className="gradient-text auth-card__link">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
