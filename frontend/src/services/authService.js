import api from './api.js';

export const authService = {
  login: async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    return res.data;
  },
  register: async (data) => {
    const res = await api.post('/auth/register', data);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await api.put('/auth/profile', data);
    return res.data;
  },
  changePassword: async (passwords) => {
    const res = await api.post('/auth/change-password', passwords);
    return res;
  },
  logout: async () => {
    const res = await api.post('/auth/logout');
    return res.data;
  },
};
