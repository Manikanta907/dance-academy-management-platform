import { ReportService } from '../services/report.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class ReportController {
  static async getEnrollmentReport(req, res, next) {
    try {
      const data = await ReportService.getEnrollmentReport(req.query);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  static async getAttendanceReport(req, res, next) {
    try {
      const data = await ReportService.getAttendanceReport(req.query);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  static async getRevenueReport(req, res, next) {
    try {
      const data = await ReportService.getRevenueReport(req.query);
      return sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  static async exportExcel(req, res, next) {
    try {
      const { type } = req.params;
      return await ReportService.exportExcel(type, req.query, res);
    } catch (error) {
      return sendError(res, error.message || 'Export failed.', 400);
    }
  }
}
