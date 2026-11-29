import { MembershipService } from '../services/membership.service.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class MembershipController {
  static async getPlans(req, res, next) {
    try {
      const plans = await MembershipService.getPlans();
      return sendSuccess(res, plans);
    } catch (error) {
      next(error);
    }
  }

  static async createPlan(req, res, next) {
    try {
      const plan = await MembershipService.createPlan(req.body);
      return sendSuccess(res, plan, 'Membership plan created.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to create plan.', 400);
    }
  }

  static async assign(req, res, next) {
    try {
      const membership = await MembershipService.assignToStudent(req.body);
      return sendSuccess(res, membership, 'Membership assigned to student.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to assign membership.', 400);
    }
  }

  static async getStudentMemberships(req, res, next) {
    try {
      const studentId = req.params.studentId || req.user?.studentId;
      const memberships = await MembershipService.getStudentMemberships(studentId);
      return sendSuccess(res, memberships);
    } catch (error) {
      next(error);
    }
  }
}
