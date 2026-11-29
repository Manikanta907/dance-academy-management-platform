import { StudentService } from '../services/student.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class StudentController {
  static async getAll(req, res, next) {
    try {
      const { search, status, page, limit, sortBy, sortOrder } = req.query;
      const result = await StudentService.getAll({
        search,
        status,
        page: page ? parseInt(page, 10) : 1,
        limit: limit ? parseInt(limit, 10) : 10,
        sortBy,
        sortOrder,
      });
      return sendSuccess(res, result.students, undefined, 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const student = await StudentService.getById(req.params.id);
      return sendSuccess(res, student);
    } catch (error) {
      return sendError(res, error.message || 'Student not found.', 404);
    }
  }

  static async create(req, res, next) {
    try {
      const student = await StudentService.create(req.body);
      return sendSuccess(res, student, 'Student created successfully.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Could not create student.', 400);
    }
  }

  static async update(req, res, next) {
    try {
      const student = await StudentService.update(req.params.id, req.body);
      return sendSuccess(res, student, 'Student updated successfully.');
    } catch (error) {
      return sendError(res, error.message || 'Could not update student.', 400);
    }
  }

  static async delete(req, res, next) {
    try {
      const result = await StudentService.delete(req.params.id);
      return sendSuccess(res, result, 'Student deleted successfully.');
    } catch (error) {
      return sendError(res, error.message || 'Could not delete student.', 400);
    }
  }
}
