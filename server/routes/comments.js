/**
 * Comment Routes
 * 
 * Handles CRUD operations for comments on blog posts.
 * All routes are nested under /api/posts/:postId/comments
 * 
 * - GET / — List comments for a post — public
 * - POST / — Add comment — authenticated
 * - PUT /:id — Update own comment — authenticated + owner
 * - DELETE /:id — Delete own comment — authenticated + owner
 */

const express = require('express');
const router = express.Router({ mergeParams: true }); // Access :postId from parent route
const { body, validationResult } = require('express-validator');
const { queryAll, queryOne, runStatement } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

/**
 * GET /api/posts/:postId/comments
 * Retrieve all comments for a specific post
 */
router.get('/', (req, res) => {
  try {
    const { postId } = req.params;

    // Verify the post exists
    const post = queryOne('SELECT id FROM posts WHERE id = ?', [postId]);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Fetch comments with author info, ordered oldest first
    const comments = queryAll(`
      SELECT 
        comments.id,
        comments.body,
        comments.post_id,
        comments.user_id,
        comments.created_at,
        comments.updated_at,
        users.name as author_name
      FROM comments
      JOIN users ON comments.user_id = users.id
      WHERE comments.post_id = ?
      ORDER BY comments.created_at ASC
    `, [postId]);

    res.json({ comments });
  } catch (err) {
    console.error('Error fetching comments:', err);
    res.status(500).json({ error: 'Server error while fetching comments' });
  }
});

/**
 * POST /api/posts/:postId/comments
 * Add a new comment to a post (authenticated users only)
 */
router.post(
  '/',
  requireAuth,
  [
    body('body')
      .trim()
      .notEmpty().withMessage('Comment text is required')
      .isLength({ min: 1, max: 2000 }).withMessage('Comment must be 1-2000 characters')
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { postId } = req.params;
      const { body: commentBody } = req.body;

      // Verify the post exists
      const post = queryOne('SELECT id FROM posts WHERE id = ?', [postId]);
      if (!post) {
        return res.status(404).json({ error: 'Post not found' });
      }

      const result = runStatement(
        'INSERT INTO comments (body, post_id, user_id) VALUES (?, ?, ?)',
        [commentBody, postId, req.user.id]
      );

      // Fetch the created comment with author info
      const comment = queryOne(`
        SELECT 
          comments.id,
          comments.body,
          comments.post_id,
          comments.user_id,
          comments.created_at,
          comments.updated_at,
          users.name as author_name
        FROM comments
        JOIN users ON comments.user_id = users.id
        WHERE comments.id = ?
      `, [result.lastInsertRowid]);

      res.status(201).json({
        message: 'Comment added successfully',
        comment
      });
    } catch (err) {
      console.error('Error creating comment:', err);
      res.status(500).json({ error: 'Server error while creating comment' });
    }
  }
);

/**
 * PUT /api/posts/:postId/comments/:id
 * Update a comment (owner only)
 */
router.put(
  '/:id',
  requireAuth,
  [
    body('body')
      .trim()
      .notEmpty().withMessage('Comment text is required')
      .isLength({ min: 1, max: 2000 }).withMessage('Comment must be 1-2000 characters')
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { id } = req.params;

      // Check if comment exists and belongs to the user
      const existingComment = queryOne('SELECT * FROM comments WHERE id = ?', [id]);
      if (!existingComment) {
        return res.status(404).json({ error: 'Comment not found' });
      }
      if (existingComment.user_id !== req.user.id) {
        return res.status(403).json({ error: 'You can only edit your own comments' });
      }

      const { body: commentBody } = req.body;

      runStatement(
        "UPDATE comments SET body = ?, updated_at = datetime('now') WHERE id = ?",
        [commentBody, id]
      );

      // Fetch updated comment
      const comment = queryOne(`
        SELECT 
          comments.id,
          comments.body,
          comments.post_id,
          comments.user_id,
          comments.created_at,
          comments.updated_at,
          users.name as author_name
        FROM comments
        JOIN users ON comments.user_id = users.id
        WHERE comments.id = ?
      `, [id]);

      res.json({
        message: 'Comment updated successfully',
        comment
      });
    } catch (err) {
      console.error('Error updating comment:', err);
      res.status(500).json({ error: 'Server error while updating comment' });
    }
  }
);

/**
 * DELETE /api/posts/:postId/comments/:id
 * Delete a comment (owner only)
 */
router.delete('/:id', requireAuth, (req, res) => {
  try {
    const { id } = req.params;

    const comment = queryOne('SELECT * FROM comments WHERE id = ?', [id]);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    if (comment.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own comments' });
    }

    runStatement('DELETE FROM comments WHERE id = ?', [id]);

    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    console.error('Error deleting comment:', err);
    res.status(500).json({ error: 'Server error while deleting comment' });
  }
});

module.exports = router;
