import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only logout on 401 for auth endpoints, not for all endpoints
    if (error.response?.status === 401 && error.config?.url?.includes('/auth/')) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    // Don't auto-logout for other endpoints - let the component handle it
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/profile', userData)
};

// Posts API calls
export const postsAPI = {
  getAll: (params) => api.get('/posts', { params }),
  getById: (id) => api.get(`/posts/${id}`),
  getBySlug: (slug) => api.get(`/posts/${slug}`),
  getByCategory: (categoryId) => api.get(`/posts/category/${categoryId}`),
  search: (query) => api.get('/posts/search', { params: { q: query } }),
  create: (postData) => api.post('/posts', postData),
  update: (id, postData) => api.put(`/posts/${id}`, postData),
  delete: (id) => api.delete(`/posts/${id}`),
  getMyPosts: () => api.get('/posts/user/my-posts')
};

// Categories API calls
export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  getBySlug: (slug) => api.get(`/categories/${slug}`),
  create: (categoryData) => api.post('/categories', categoryData),
  update: (id, categoryData) => api.put(`/categories/${id}`, categoryData),
  delete: (id) => api.delete(`/categories/${id}`)
};

// Users API calls
export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  updateRole: (id, role) => api.put(`/users/${id}/role`, { role }),
  delete: (id) => api.delete(`/users/${id}`),
  getEarnings: () => api.get('/users/earnings'),
  requestWithdrawal: (amount, upiId) => api.post('/users/withdraw', { amount, upiId }),
  getWithdrawals: () => api.get('/users/withdrawals')
};

// Tags API calls
export const tagsAPI = {
  getAll: (params) => api.get('/tags', { params }),
  search: (query) => api.get('/tags/search', { params: { q: query } }),
  create: (name) => api.post('/tags', { name }),
  incrementUsage: (tagIds) => api.post('/tags/usage', { tagIds })
};

// Comments API calls
export const commentsAPI = {
  getByPost: (postId) => api.get(`/comments/post/${postId}`),
  create: (commentData) => api.post('/comments', commentData),
  update: (id, commentData) => api.put(`/comments/${id}`, commentData),
  delete: (id) => api.delete(`/comments/${id}`),
  reply: (commentId, replyData) => api.post(`/comments/${commentId}/reply`, replyData)
};

// Admin API calls
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getAllPosts: () => api.get('/posts/admin/all'),
  getPendingWithdrawals: () => api.get('/admin/withdrawals/pending'),
  approveWithdrawal: (id) => api.put(`/admin/withdrawals/${id}/approve`),
  rejectWithdrawal: (id) => api.put(`/admin/withdrawals/${id}/reject`),
  approvePost: (id) => api.put(`/posts/admin/${id}/approve`),
  rejectPost: (id) => api.put(`/posts/admin/${id}/reject`),
};

export default api;
