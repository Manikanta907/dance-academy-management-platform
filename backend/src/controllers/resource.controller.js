import { ResourceService } from '../services/resource.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class ResourceController {
  static async getAll(req, res, next) {
    try {
      const { courseId } = req.query;
      const resources = await ResourceService.getAll(courseId);
      return sendSuccess(res, resources);
    } catch (error) {
      next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const resource = await ResourceService.create(req.body);
      return sendSuccess(res, resource, 'Learning resource added.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to add learning resource.', 400);
    }
  }

  static async delete(req, res, next) {
    try {
      const result = await ResourceService.delete(req.params.id);
      return sendSuccess(res, result, 'Resource removed.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to delete resource.', 400);
    }
  }
}
