import api from './api.js';

export const dashboardService = {
  getAdminStats: async () => {
    const res = await api.get('/dashboard/admin');
    return res.data;
  },
  getStudentStats: async (studentId) => {
    const url = studentId ? `/dashboard/student/${studentId}` : '/dashboard/student';
    const res = await api.get(url);
    return res.data;
  },
  getInstructorStats: async (instructorId) => {
    const url = instructorId ? `/dashboard/instructor/${instructorId}` : '/dashboard/instructor';
    const res = await api.get(url);
    return res.data;
  },
};
