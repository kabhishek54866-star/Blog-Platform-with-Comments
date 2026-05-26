/**
 * API Helper Module
 * 
 * Axios instance configured with base URL and credentials.
 * Provides named functions for all API operations.
 */

import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // Send cookies with every request
  headers: {
    'Content-Type': 'application/json'
  }
});

// ─── Auth API ────────────────────────────────────────────────────────────────

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me')
};

// ─── Posts API ───────────────────────────────────────────────────────────────

export const postsAPI = {
  getAll: (page = 1, limit = 6) => api.get(`/posts?page=${page}&limit=${limit}`),
  getById: (id) => api.get(`/posts/${id}`),
  create: (data) => api.post('/posts', data),
  update: (id, data) => api.put(`/posts/${id}`, data),
  delete: (id) => api.delete(`/posts/${id}`)
};

// ─── Comments API ────────────────────────────────────────────────────────────

export const commentsAPI = {
  getByPost: (postId) => api.get(`/posts/${postId}/comments`),
  create: (postId, data) => api.post(`/posts/${postId}/comments`, data),
  update: (postId, commentId, data) => api.put(`/posts/${postId}/comments/${commentId}`, data),
  delete: (postId, commentId) => api.delete(`/posts/${postId}/comments/${commentId}`)
};

export default api;
