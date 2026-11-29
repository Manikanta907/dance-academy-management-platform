import api from './api.js';

export const downloadBlobFile = (blobData, filename) => {
  const blob = new Blob([blobData], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.parentNode.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const paymentService = {
  getAll: async (params) => {
    const res = await api.get('/payments', { params });
    return res;
  },
  getById: async (id) => {
    const res = await api.get(`/payments/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/payments', data);
    return res.data;
  },
  updateStatus: async (id, status, notes, transactionRef) => {
    const res = await api.patch(`/payments/${id}/status`, { status, notes, transactionRef });
    return res.data;
  },
  payWithQr: async (id, data) => {
    const res = await api.patch(`/payments/${id}/status`, {
      status: 'PAID',
      transactionRef: data.transactionRef,
      notes: data.notes || 'Paid via Academy QR Code',
    });
    return res.data;
  },
  downloadReceiptBlob: async (id, receiptNumber = 'Receipt') => {
    const res = await api.get(`/payments/${id}/receipt`, { responseType: 'blob' });
    downloadBlobFile(res.data, `${receiptNumber}.pdf`);
  },
  getReceiptUrl: (id) => `http://localhost:5000/api/payments/${id}/receipt`,
};

export const membershipService = {
  getPlans: async () => {
    const res = await api.get('/memberships/plans');
    return res.data;
  },
  createPlan: async (data) => {
    const res = await api.post('/memberships/plans', data);
    return res.data;
  },
  assign: async (data) => {
    const res = await api.post('/memberships/assign', data);
    return res.data;
  },
  getMyMemberships: async () => {
    const res = await api.get('/memberships/my-memberships');
    return res.data;
  },
};

export const announcementService = {
  getAll: async () => {
    const res = await api.get('/announcements');
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/announcements', data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/announcements/${id}`);
    return res.data;
  },
};

export const notificationService = {
  getMyNotifications: async () => {
    const res = await api.get('/notifications');
    return res.data;
  },
  markAsRead: async (id) => {
    const res = await api.patch(`/notifications/${id}/read`);
    return res.data;
  },
  markAllAsRead: async () => {
    const res = await api.patch('/notifications/read-all');
    return res.data;
  },
};

export const resourceService = {
  getAll: async (courseId) => {
    const res = await api.get('/resources', { params: { courseId } });
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/resources', data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/resources/${id}`);
    return res.data;
  },
};

export const achievementService = {
  getAchievements: async (studentId) => {
    const url = studentId ? `/achievements/student/${studentId}` : '/achievements/my-achievements';
    const res = await api.get(url);
    return res.data;
  },
  award: async (data) => {
    const res = await api.post('/achievements/award', data);
    return res.data;
  },
  getCertificates: async () => {
    const res = await api.get('/achievements/certificates');
    return res.data;
  },
  downloadCertificateBlob: async (id, certNumber = 'Certificate') => {
    const res = await api.get(`/achievements/certificates/${id}/download`, { responseType: 'blob' });
    downloadBlobFile(res.data, `${certNumber}.pdf`);
  },
  issueCertificate: async (data) => {
    const res = await api.post('/achievements/certificates/issue', data);
    return res.data;
  },
  getEvaluations: async (params) => {
    const res = await api.get('/achievements/evaluations', { params });
    return res.data;
  },
  submitEvaluation: async (data) => {
    const res = await api.post('/achievements/evaluations', data);
    return res.data;
  },
  getLeaderboard: async () => {
    const res = await api.get('/achievements/leaderboard');
    return res.data;
  },
};

export const eventService = {
  getAll: async () => {
    const res = await api.get('/events');
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/events/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/events', data);
    return res.data;
  },
  register: async (eventId, studentId) => {
    const res = await api.post(`/events/${eventId}/register`, { studentId });
    return res.data;
  },
};

export const reportService = {
  getEnrollmentReport: async (params) => {
    const res = await api.get('/reports/enrollments', { params });
    return res.data;
  },
  getAttendanceReport: async (params) => {
    const res = await api.get('/reports/attendance', { params });
    return res.data;
  },
  getRevenueReport: async (params) => {
    const res = await api.get('/reports/revenue', { params });
    return res.data;
  },
  getExportUrl: (type, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return `http://localhost:5000/api/reports/export/${type}?${query}`;
  },
};

export const searchService = {
  globalSearch: async (q) => {
    const res = await api.get('/search', { params: { q } });
    return res.data;
  },
};
