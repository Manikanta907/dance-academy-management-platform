import { CourseService } from '../services/course.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class CourseController {
  static async getAll(req, res, next) {
    try {
      const { search, category, difficulty, status } = req.query;
      const courses = await CourseService.getAll({ search, category, difficulty, status });
      return sendSuccess(res, courses);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const course = await CourseService.getById(req.params.id);
      return sendSuccess(res, course);
    } catch (error) {
      return sendError(res, error.message || 'Course not found.', 404);
    }
  }

  static async create(req, res, next) {
    try {
      const course = await CourseService.create(req.body);
      return sendSuccess(res, course, 'Course created successfully.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to create course.', 400);
    }
  }

  static async update(req, res, next) {
    try {
      const course = await CourseService.update(req.params.id, req.body);
      return sendSuccess(res, course, 'Course updated successfully.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to update course.', 400);
    }
  }

  static async delete(req, res, next) {
    try {
      const result = await CourseService.delete(req.params.id);
      return sendSuccess(res, result, 'Course deleted successfully.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to delete course.', 400);
    }
  }

  static async getCategories(req, res, next) {
    try {
      const categories = await CourseService.getCategories();
      return sendSuccess(res, categories);
    } catch (error) {
      next(error);
    }
  }
}
