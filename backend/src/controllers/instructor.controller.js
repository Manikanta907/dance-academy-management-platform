import { InstructorService } from '../services/instructor.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class InstructorController {
  static async getAll(req, res, next) {
    try {
      const { search, status } = req.query;
      const instructors = await InstructorService.getAll({ search, status });
      return sendSuccess(res, instructors);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const instructor = await InstructorService.getById(req.params.id);
      return sendSuccess(res, instructor);
    } catch (error) {
      return sendError(res, error.message || 'Instructor not found.', 404);
    }
  }

  static async create(req, res, next) {
    try {
      const instructor = await InstructorService.create(req.body);
      return sendSuccess(res, instructor, 'Instructor created successfully.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to create instructor.', 400);
    }
  }

  static async update(req, res, next) {
    try {
      const instructor = await InstructorService.update(req.params.id, req.body);
      return sendSuccess(res, instructor, 'Instructor updated successfully.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to update instructor.', 400);
    }
  }

  static async delete(req, res, next) {
    try {
      const result = await InstructorService.delete(req.params.id);
      return sendSuccess(res, result, 'Instructor deleted successfully.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to delete instructor.', 400);
    }
  }
}
