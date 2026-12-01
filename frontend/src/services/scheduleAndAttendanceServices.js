import api from './api.js';

export const enrollmentService = {
  getAll: async (params) => {
    const res = await api.get('/enrollments', { params });
    return res.data;
  },
  enroll: async (data) => {
    const res = await api.post('/enrollments', data);
    return res.data;
  },
  updateStatus: async (id, status) => {
    const res = await api.patch(`/enrollments/${id}/status`, { status });
    return res.data;
  },
  cancel: async (id) => {
    const res = await api.post(`/enrollments/${id}/cancel`);
    return res.data;
  },
};

export const scheduleService = {
  getAll: async (params) => {
    const res = await api.get('/schedules', { params });
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/schedules/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/schedules', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/schedules/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/schedules/${id}`);
    return res.data;
  },
  getQrCode: async (sessionId) => {
    const res = await api.get(`/schedules/${sessionId}/qr`);
    return res.data;
  },
};

export const attendanceService = {
  getBySession: async (sessionId) => {
    const res = await api.get(`/attendance/session/${sessionId}`);
    return res.data;
  },
  startRollCall: async (batchId, title) => {
    const res = await api.post('/attendance/roll-call/start', { batchId, title });
    return res.data;
  },
  markBatch: async (classSessionId, records) => {
    const res = await api.post('/attendance/mark', { classSessionId, records });
    return res.data;
  },
  markViaQr: async (qrToken) => {
    const res = await api.post('/attendance/qr-checkin', { qrToken });
    return res.data;
  },
  getStudentAttendance: async (studentId) => {
    const url = studentId ? `/attendance/student/${studentId}` : '/attendance/student';
    const res = await api.get(url);
    return res.data;
  },
};
