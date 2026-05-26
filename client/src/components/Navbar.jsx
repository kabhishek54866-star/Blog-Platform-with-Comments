/**
 * Navbar Component
 * 
 * Sticky navigation bar with glassmorphism effect.
 * Shows logo, navigation links, and auth buttons.
 * Responsive with mobile hamburger menu.
 */

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate('/');
    setMenuOpen(false);
  }

  function isActive(path) {
    return location.pathname === path;
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" onClick={() => setMenuOpen(false)}>
          <span className="navbar-logo-icon">✦</span>
          <span className="navbar-logo-text">
            Blog<span className="gradient-text">Verse</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className={`navbar-menu ${menuOpen ? 'navbar-menu--open' : ''}`}>
          <Link
            to="/"
            className={`navbar-link ${isActive('/') ? 'navbar-link--active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            Home
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/create"
                className={`navbar-link ${isActive('/create') ? 'navbar-link--active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                Write Post
              </Link>
              <div className="navbar-divider" />
              <div className="navbar-user">
                <div className="navbar-avatar">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <span className="navbar-username">{user?.name}</span>
              </div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
                id="logout-btn"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`navbar-link ${isActive('/login') ? 'navbar-link--active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary btn-sm"
                onClick={() => setMenuOpen(false)}
                id="register-btn"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className={`navbar-hamburger ${menuOpen ? 'navbar-hamburger--open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          id="menu-toggle"
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </nav>
  );
}
