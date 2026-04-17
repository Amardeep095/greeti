import axios from 'axios';

// In dev: Vite proxies /api → localhost:5000 (no CORS needed)
// In prod: VITE_API_URL must be set to https://your-api.onrender.com/api
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Attach JWT on every request ───────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vivah_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (err) => Promise.reject(err));

// ── Handle responses globally ─────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status  = err.response?.status;
    const message = err.response?.data?.message || err.message || 'Network error. Please try again.';

    // Auto-logout on expired/invalid token
    if (status === 401) {
      localStorage.removeItem('vivah_token');
      // Don't redirect if on the public invite page
      if (!window.location.pathname.startsWith('/invite/')) {
        window.location.href = '/';
      }
    }

    // Return a consistent error shape
    return Promise.reject({ message, status });
  }
);

// ── Auth ──────────────────────────────────────────────────────
export const authService = {
  register:       (d) => api.post('/auth/register', d),
  login:          (d) => api.post('/auth/login', d),
  me:             ()  => api.get('/auth/me'),
  updateProfile:  (d) => api.put('/auth/profile', d),
  changePassword: (d) => api.put('/auth/password', d),
};

// ── Templates ─────────────────────────────────────────────────
export const templateService = {
  getAll: (params = {}) => api.get('/templates', { params }),
  getOne: (id)          => api.get(`/templates/${id}`),
};

// ── Invitations ───────────────────────────────────────────────
export const invitationService = {
  getAll:       ()           => api.get('/invitations'),
  getOne:       (id)         => api.get(`/invitations/${id}`),
  getPublic:    (shareId)    => api.get(`/invitations/public/${shareId}`),
  create:       (d)          => api.post('/invitations', d),
  update:       (id, d)      => api.put(`/invitations/${id}`, d),
  updateStatus: (id, status) => api.patch(`/invitations/${id}/status`, { status }),
  delete:       (id)         => api.delete(`/invitations/${id}`),
};

// ── RSVP ──────────────────────────────────────────────────────
export const rsvpService = {
  submit: (shareId, d) => api.post(`/rsvp/${shareId}`, d),
  getAll: (invId)      => api.get(`/rsvp/${invId}`),
};

// ── Upload ────────────────────────────────────────────────────
export const uploadService = {
  image: (file, folder = 'gallery') => {
    const form = new FormData();
    form.append('image', file);
    form.append('folder', folder);
    return api.post('/upload/image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  remove: (publicId) => api.delete(`/upload/${encodeURIComponent(publicId)}`),
};

// ── Admin ─────────────────────────────────────────────────────
export const adminService = {
  stats:          ()          => api.get('/admin/stats'),
  users:          ()          => api.get('/admin/users'),
  updateRole:     (id, role)  => api.patch(`/admin/users/${id}/role`, { role }),
  allTemplates:   ()          => api.get('/admin/templates'),
  createTemplate: (d)         => api.post('/admin/templates', d),
  updateTemplate: (id, d)     => api.put(`/admin/templates/${id}`, d),
  deleteTemplate: (id)        => api.delete(`/admin/templates/${id}`),
};

export default api;
