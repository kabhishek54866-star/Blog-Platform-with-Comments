/**
 * Authentication Middleware
 * 
 * Provides two middleware functions:
 * - requireAuth: Blocks unauthenticated requests (401)
 * - optionalAuth: Attaches user info if available, but allows guests
 */

const jwt = require('jsonwebtoken');

/**
 * Required authentication middleware.
 * Extracts JWT from HTTP-only cookie, verifies it, and attaches
 * the decoded user payload to req.user.
 * Returns 401 if no token or invalid token.
 */
function requireAuth(req, res, next) {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }

    // Verify token and extract payload
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email
    };

    next();
  } catch (err) {
    // Token expired or tampered
    return res.status(401).json({ error: 'Invalid or expired token. Please log in again.' });
  }
}

/**
 * Optional authentication middleware.
 * Same as requireAuth, but doesn't block unauthenticated requests.
 * Useful for routes where both guests and logged-in users should have access,
 * but we want to know if the user is authenticated (e.g., to show edit buttons).
 */
function optionalAuth(req, res, next) {
  try {
    const token = req.cookies.token;

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = {
        id: decoded.id,
        name: decoded.name,
        email: decoded.email
      };
    }
  } catch (err) {
    // Invalid token — treat as guest, don't block
    req.user = null;
  }

  next();
}

module.exports = { requireAuth, optionalAuth };
