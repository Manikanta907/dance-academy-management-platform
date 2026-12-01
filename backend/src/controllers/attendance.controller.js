import { AttendanceService } from '../services/attendance.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class AttendanceController {
  static async getBySession(req, res, next) {
    try {
      const data = await AttendanceService.getBySession(req.params.sessionId);
      return sendSuccess(res, data);
    } catch (error) {
      return sendError(res, error.message || 'Failed to fetch attendance for session.', 400);
    }
  }

  static async markBatch(req, res, next) {
    try {
      const { classSessionId, records } = req.body;
      const result = await AttendanceService.markAttendanceBatch(classSessionId, records);
      return sendSuccess(res, result, 'Attendance recorded successfully.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to record attendance.', 400);
    }
  }

  static async markViaQr(req, res, next) {
    try {
      const studentId = req.user?.studentId;
      if (!studentId) {
        return sendError(res, 'Only registered students can check in via QR code.', 403);
      }
      const { qrToken } = req.body;
      const result = await AttendanceService.markViaQr(studentId, qrToken);
      return sendSuccess(res, result, result.message);
    } catch (error) {
      return sendError(res, error.message || 'QR Check-in failed.', 400);
    }
  }

  static async startRollCall(req, res, next) {
    try {
      const { batchId, title } = req.body;
      const result = await AttendanceService.startRollCall({
        batchId,
        title,
        user: req.user,
      });
      return sendSuccess(res, result, result.message, result.resumed ? 200 : 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to start roll call session.', 400);
    }
  }

  static async getStudentAttendance(req, res, next) {
    try {
      const studentId = req.params.studentId || req.user?.studentId;
      if (!studentId) {
        return sendError(res, 'Student ID required.', 400);
      }
      const data = await AttendanceService.getStudentAttendance(studentId);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }
}
