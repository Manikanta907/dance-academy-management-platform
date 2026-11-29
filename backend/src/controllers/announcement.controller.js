import { AnnouncementService } from '../services/announcement.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class AnnouncementController {
  static async getAll(req, res, next) {
    try {
      const userRole = req.user?.role || 'ALL';
      const announcements = await AnnouncementService.getAll(userRole);
      return sendSuccess(res, announcements);
    } catch (error) {
      next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const announcement = await AnnouncementService.create(req.body);
      return sendSuccess(res, announcement, 'Announcement published.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to create announcement.', 400);
    }
  }

  static async delete(req, res, next) {
    try {
      const result = await AnnouncementService.delete(req.params.id);
      return sendSuccess(res, result, 'Announcement removed.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to delete announcement.', 400);
    }
  }
}
