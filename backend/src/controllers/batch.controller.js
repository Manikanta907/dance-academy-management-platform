import { BatchService } from '../services/batch.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class BatchController {
  static async getAll(req, res, next) {
    try {
      const { courseId, instructorId, status } = req.query;
      const batches = await BatchService.getAll({ courseId, instructorId, status });
      return sendSuccess(res, batches);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const batch = await BatchService.getById(req.params.id);
      return sendSuccess(res, batch);
    } catch (error) {
      return sendError(res, error.message || 'Batch not found.', 404);
    }
  }

  static async create(req, res, next) {
    try {
      const batch = await BatchService.create(req.body);
      return sendSuccess(res, batch, 'Batch created successfully.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to create batch.', 400);
    }
  }

  static async update(req, res, next) {
    try {
      const batch = await BatchService.update(req.params.id, req.body);
      return sendSuccess(res, batch, 'Batch updated successfully.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to update batch.', 400);
    }
  }

  static async delete(req, res, next) {
    try {
      const result = await BatchService.delete(req.params.id);
      return sendSuccess(res, result, 'Batch deleted successfully.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to delete batch.', 400);
    }
  }

  static async getClassrooms(req, res, next) {
    try {
      const classrooms = await BatchService.getClassrooms();
      return sendSuccess(res, classrooms);
    } catch (error) {
      next(error);
    }
  }
}
