import { EnrollmentService } from '../services/enrollment.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class EnrollmentController {
  static async getAll(req, res, next) {
    try {
      const { studentId, batchId, courseId, status } = req.query;
      const enrollments = await EnrollmentService.getAll({ studentId, batchId, courseId, status });
      return sendSuccess(res, enrollments);
    } catch (error) {
      next(error);
    }
  }

  static async enroll(req, res, next) {
    try {
      const enrollment = await EnrollmentService.enroll(req.body);
      return sendSuccess(res, enrollment, 'Enrolled successfully!', 201);
    } catch (error) {
      return sendError(res, error.message || 'Enrollment failed.', 400);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const { status } = req.body;
      const enrollment = await EnrollmentService.updateStatus(req.params.id, status);
      return sendSuccess(res, enrollment, 'Enrollment status updated.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to update enrollment.', 400);
    }
  }

  static async cancel(req, res, next) {
    try {
      const enrollment = await EnrollmentService.cancel(req.params.id);
      return sendSuccess(res, enrollment, 'Enrollment cancelled.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to cancel enrollment.', 400);
    }
  }
}
