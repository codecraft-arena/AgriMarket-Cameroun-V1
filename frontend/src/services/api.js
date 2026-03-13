import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  logout:   ()     => api.post('/auth/logout'),
  me:       ()     => api.get('/auth/me'),
};

// ── Products ──────────────────────────────────────────────────
export const productsApi = {
  getAll:    (params) => api.get('/products', { params }),
  getById:   (id)     => api.get(`/products/${id}`),
  getMine:   ()       => api.get('/products/seller/mine'),
  create:    (data)   => api.post('/products', data),
  update:    (id, data) => api.put(`/products/${id}`, data),
  delete:    (id)     => api.delete(`/products/${id}`),
};

// ── Categories ────────────────────────────────────────────────
export const categoriesApi = {
  getAll: () => api.get('/categories'),
};

// ── Cart ──────────────────────────────────────────────────────
export const cartApi = {
  get:    ()            => api.get('/cart'),
  add:    (data)        => api.post('/cart', data),
  update: (id, data)    => api.put(`/cart/${id}`, data),
  remove: (id)          => api.delete(`/cart/${id}`),
  clear:  ()            => api.delete('/cart/clear'),
};

// ── Orders ────────────────────────────────────────────────────
export const ordersApi = {
  place:           (data)        => api.post('/orders', data),
  getMine:         ()            => api.get('/orders'),
  getById:         (id)          => api.get(`/orders/${id}`),
  getSellerOrders: ()            => api.get('/orders/seller/incoming'),
  updateStatus:    (id, status)  => api.put(`/orders/${id}/status`, { status }),
  getPaymentMethods: ()          => api.get('/orders/payment-methods'),
};
// ── Admin ─────────────────────────────────────────────────
export const adminApi = {
  getStats:         ()                  => api.get('/admin/stats'),
  getUsers:         (params)            => api.get('/admin/users', { params }),
  updateUserStatus: (id, account_status) => api.put(`/admin/users/${id}/status`, { account_status }),
  deleteUser:       (id)                => api.delete(`/admin/users/${id}`),
  getAllProducts:    ()                  => api.get('/admin/products'),
  getAllOrders:      ()                  => api.get('/admin/orders'),
};
export default api;
