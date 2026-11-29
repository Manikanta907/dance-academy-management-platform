import { DashboardService } from '../services/dashboard.service.js';
import { prisma } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class DashboardController {
  static async getAdminStats(req, res, next) {
    try {
      const stats = await DashboardService.getAdminStats();
      return sendSuccess(res, stats);
    } catch (error) {
      next(error);
    }
  }

  static async getStudentStats(req, res, next) {
    try {
      let studentId = req.params.studentId || req.user?.studentId;
      if (!studentId && req.user?.userId) {
        const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
        studentId = student?.id;
      }
      if (!studentId && req.user?.role === 'ADMIN') {
        const firstStudent = await prisma.student.findFirst();
        studentId = firstStudent?.id;
      }
      if (!studentId) {
        return sendError(res, 'Student identity not found. No student profile linked to this user.', 400);
      }
      const stats = await DashboardService.getStudentStats(studentId);
      return sendSuccess(res, stats);
    } catch (error) {
      next(error);
    }
  }

  static async getInstructorStats(req, res, next) {
    try {
      let instructorId = req.params.instructorId || req.user?.instructorId;
      if (!instructorId && req.user?.userId) {
        const instructor = await prisma.instructor.findUnique({ where: { userId: req.user.userId } });
        instructorId = instructor?.id;
      }
      if (!instructorId && req.user?.role === 'ADMIN') {
        const firstInstructor = await prisma.instructor.findFirst();
        instructorId = firstInstructor?.id;
      }
      if (!instructorId) {
        return sendError(res, 'Instructor identity not found. No instructor profile linked to this user.', 400);
      }
      const stats = await DashboardService.getInstructorStats(instructorId);
      return sendSuccess(res, stats);
    } catch (error) {
      next(error);
    }
  }
}

