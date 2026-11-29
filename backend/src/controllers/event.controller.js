import { EventService } from '../services/event.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class EventController {
  static async getAll(req, res, next) {
    try {
      const events = await EventService.getAll();
      return sendSuccess(res, events);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const event = await EventService.getById(req.params.id);
      return sendSuccess(res, event);
    } catch (error) {
      return sendError(res, error.message || 'Event not found.', 404);
    }
  }

  static async create(req, res, next) {
    try {
      const event = await EventService.create(req.body);
      return sendSuccess(res, event, 'Event created successfully.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to create event.', 400);
    }
  }

  static async registerStudent(req, res, next) {
    try {
      const studentId = req.user?.studentId || req.body.studentId;
      if (!studentId) {
        return sendError(res, 'Student account required for registration.', 400);
      }
      const registration = await EventService.registerStudent(req.params.id, studentId);
      return sendSuccess(res, registration, 'Registered for event successfully!', 201);
    } catch (error) {
      return sendError(res, error.message || 'Event registration failed.', 400);
    }
  }
}
