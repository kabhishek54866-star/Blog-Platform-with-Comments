/**
 * Post Routes
 * 
 * Handles CRUD operations for blog posts.
 * - GET / — List all posts (paginated) — public
 * - GET /:id — Get single post — public
 * - POST / — Create post — authenticated
 * - PUT /:id — Update own post — authenticated + owner
 * - DELETE /:id — Delete own post — authenticated + owner
 */

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { queryAll, queryOne, runStatement } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

/**
 * GET /api/posts
 * Retrieve paginated list of posts with author info.
 * Query params: page (default: 1), limit (default: 6)
 */
router.get('/', (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 6));
    const offset = (page - 1) * limit;

    // Get total count for pagination
    const countRow = queryOne('SELECT COUNT(*) as total FROM posts');
    const total = countRow ? countRow.total : 0;

    // Fetch posts with author name, ordered by newest first
    const posts = queryAll(`
      SELECT 
        posts.id,
        posts.title,
        posts.content,
        posts.user_id,
        posts.created_at,
        posts.updated_at,
        users.name as author_name
      FROM posts
      JOIN users ON posts.user_id = users.id
      ORDER BY posts.created_at DESC
      LIMIT ? OFFSET ?
    `, [limit, offset]);

    // Calculate pagination metadata
    const totalPages = Math.ceil(total / limit);

    res.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (err) {
    console.error('Error fetching posts:', err);
    res.status(500).json({ error: 'Server error while fetching posts' });
  }
});

/**
 * GET /api/posts/:id
 * Retrieve a single post by ID with author info
 */
router.get('/:id', (req, res) => {
  try {
    const post = queryOne(`
      SELECT 
        posts.id,
        posts.title,
        posts.content,
        posts.user_id,
        posts.created_at,
        posts.updated_at,
        users.name as author_name
      FROM posts
      JOIN users ON posts.user_id = users.id
      WHERE posts.id = ?
    `, [req.params.id]);

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json({ post });
  } catch (err) {
    console.error('Error fetching post:', err);
    res.status(500).json({ error: 'Server error while fetching post' });
  }
});

/**
 * POST /api/posts
 * Create a new blog post (authenticated users only)
 */
router.post(
  '/',
  requireAuth,
  [
    body('title')
      .trim()
      .notEmpty().withMessage('Title is required')
      .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
    body('content')
      .trim()
      .notEmpty().withMessage('Content is required')
      .isLength({ min: 10 }).withMessage('Content must be at least 10 characters')
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { title, content } = req.body;

      const result = runStatement(
        'INSERT INTO posts (title, content, user_id) VALUES (?, ?, ?)',
        [title, content, req.user.id]
      );

      // Fetch the created post with author info
      const post = queryOne(`
        SELECT 
          posts.id,
          posts.title,
          posts.content,
          posts.user_id,
          posts.created_at,
          posts.updated_at,
          users.name as author_name
        FROM posts
        JOIN users ON posts.user_id = users.id
        WHERE posts.id = ?
      `, [result.lastInsertRowid]);

      res.status(201).json({
        message: 'Post created successfully',
        post
      });
    } catch (err) {
      console.error('Error creating post:', err);
      res.status(500).json({ error: 'Server error while creating post' });
    }
  }
);

/**
 * PUT /api/posts/:id
 * Update an existing post (owner only)
 */
router.put(
  '/:id',
  requireAuth,
  [
    body('title')
      .trim()
      .notEmpty().withMessage('Title is required')
      .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
    body('content')
      .trim()
      .notEmpty().withMessage('Content is required')
      .isLength({ min: 10 }).withMessage('Content must be at least 10 characters')
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      // Check if post exists and belongs to the user
      const existingPost = queryOne('SELECT * FROM posts WHERE id = ?', [req.params.id]);
      if (!existingPost) {
        return res.status(404).json({ error: 'Post not found' });
      }
      if (existingPost.user_id !== req.user.id) {
        return res.status(403).json({ error: 'You can only edit your own posts' });
      }

      const { title, content } = req.body;

      runStatement(
        "UPDATE posts SET title = ?, content = ?, updated_at = datetime('now') WHERE id = ?",
        [title, content, req.params.id]
      );

      // Fetch updated post
      const post = queryOne(`
        SELECT 
          posts.id,
          posts.title,
          posts.content,
          posts.user_id,
          posts.created_at,
          posts.updated_at,
          users.name as author_name
        FROM posts
        JOIN users ON posts.user_id = users.id
        WHERE posts.id = ?
      `, [req.params.id]);

      res.json({
        message: 'Post updated successfully',
        post
      });
    } catch (err) {
      console.error('Error updating post:', err);
      res.status(500).json({ error: 'Server error while updating post' });
    }
  }
);

/**
 * DELETE /api/posts/:id
 * Delete a post (owner only). Also deletes associated comments via CASCADE.
 */
router.delete('/:id', requireAuth, (req, res) => {
  try {
    const post = queryOne('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    if (post.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own posts' });
    }

    // Manually delete comments first since sql.js CASCADE can be unreliable
    runStatement('DELETE FROM comments WHERE post_id = ?', [req.params.id]);
    runStatement('DELETE FROM posts WHERE id = ?', [req.params.id]);

    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    console.error('Error deleting post:', err);
    res.status(500).json({ error: 'Server error while deleting post' });
  }
});

module.exports = router;
