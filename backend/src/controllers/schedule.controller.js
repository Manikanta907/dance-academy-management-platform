import { ScheduleService } from '../services/schedule.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class ScheduleController {
  static async getAll(req, res, next) {
    try {
      const { batchId, instructorId, classroomId, startDate, endDate, status } = req.query;
      const sessions = await ScheduleService.getAll({
        batchId,
        instructorId,
        classroomId,
        startDate,
        endDate,
        status,
      });
      return sendSuccess(res, sessions);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const session = await ScheduleService.getById(req.params.id);
      return sendSuccess(res, session);
    } catch (error) {
      return sendError(res, error.message || 'Session not found.', 404);
    }
  }

  static async create(req, res, next) {
    try {
      const session = await ScheduleService.create(req.body);
      return sendSuccess(res, session, 'Class session scheduled successfully.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to schedule class session.', 400);
    }
  }

  static async update(req, res, next) {
    try {
      const session = await ScheduleService.update(req.params.id, req.body);
      return sendSuccess(res, session, 'Class session updated successfully.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to update session.', 400);
    }
  }

  static async delete(req, res, next) {
    try {
      const result = await ScheduleService.delete(req.params.id);
      return sendSuccess(res, result, 'Class session deleted.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to delete session.', 400);
    }
  }

  static async getSessionQr(req, res, next) {
    try {
      const qrData = await ScheduleService.generateQrCode(req.params.id);
      return sendSuccess(res, qrData);
    } catch (error) {
      return sendError(res, error.message || 'Could not generate session QR.', 400);
    }
  }
}
