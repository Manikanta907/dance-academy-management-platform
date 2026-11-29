import api from './api.js';

export const studentService = {
  getAll: async (params) => {
    const res = await api.get('/students', { params });
    return res;
  },
  getById: async (id) => {
    const res = await api.get(`/students/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/students', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/students/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/students/${id}`);
    return res.data;
  },
};

export const instructorService = {
  getAll: async (params) => {
    const res = await api.get('/instructors', { params });
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/instructors/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/instructors', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/instructors/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/instructors/${id}`);
    return res.data;
  },
};

export const courseService = {
  getAll: async (params) => {
    const res = await api.get('/courses', { params });
    return res.data;
  },
  getCategories: async () => {
    const res = await api.get('/categories');
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/courses/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/courses', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/courses/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/courses/${id}`);
    return res.data;
  },
};

export const batchService = {
  getAll: async (params) => {
    const res = await api.get('/batches', { params });
    return res.data;
  },
  getClassrooms: async () => {
    const res = await api.get('/batches/classrooms');
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/batches/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/batches', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/batches/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/batches/${id}`);
    return res.data;
  },
};
