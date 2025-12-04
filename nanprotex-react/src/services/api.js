import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Service
export const authService = {
  register: (email, password, name) =>
    api.post('/auth/register', { email, password, name, acceptTerms: 'true' }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  logout: () => localStorage.removeItem('token'),
};

// Products Service
export const productsService = {
  getAll: (params = {}) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  search: (query) => api.get('/products', { params: { search: query } }),
  getByCategory: (category) => api.get('/products', { params: { category } }),
};

// Cart Service
export const cartService = {
  getCart: () => api.get('/cart'),
  addItem: (productId, quantity) => api.post('/cart', { productId, quantity }),
  removeItem: (productId) => api.delete(`/cart/${productId}`),
  updateItem: (productId, quantity) => api.put(`/cart/${productId}`, { quantity }),
  clear: () => api.delete('/cart'),
};

// Orders Service
export const ordersService = {
  create: (orderData) => api.post('/orders', orderData),
  getMyOrders: () => api.get('/orders'),
  getOrder: (id) => api.get(`/orders/${id}`),
};

// Users Service
export const usersService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
};

// Admin Service
export const adminService = {
  addProduct: (productData) => api.post('/admin/products', productData),
  updateProduct: (id, productData) => api.put(`/admin/products/${id}`, productData),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  getDashboard: () => api.get('/admin/dashboard'),
};

// Contact Service
export const contactService = {
  sendMessage: (data) => api.post('/contact', data),
};

export default api;
