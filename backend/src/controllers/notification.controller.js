import { NotificationService } from '../services/notification.service.js';
import { sendSuccess } from '../utils/response.js';

export class NotificationController {
  static async getMyNotifications(req, res, next) {
    try {
      const notifications = await NotificationService.getForUser(req.user.userId);
      return sendSuccess(res, notifications);
    } catch (error) {
      next(error);
    }
  }

  static async markAsRead(req, res, next) {
    try {
      await NotificationService.markAsRead(req.params.id, req.user.userId);
      return sendSuccess(res, null, 'Notification marked as read.');
    } catch (error) {
      next(error);
    }
  }

  static async markAllAsRead(req, res, next) {
    try {
      await NotificationService.markAllAsRead(req.user.userId);
      return sendSuccess(res, null, 'All notifications marked as read.');
    } catch (error) {
      next(error);
    }
  }
}
