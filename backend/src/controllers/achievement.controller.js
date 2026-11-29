import { AchievementService } from '../services/achievement.service.js';
import { prisma } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { generateCertificatePDF } from '../utils/pdfGenerator.js';

export class AchievementController {
  static async getStudentAchievements(req, res, next) {
    try {
      const studentId = req.params.studentId || req.user?.studentId;
      if (!studentId) return sendError(res, 'Student ID required.', 400);
      const achievements = await AchievementService.getStudentAchievements(studentId);
      return sendSuccess(res, achievements);
    } catch (error) {
      next(error);
    }
  }

  static async awardAchievement(req, res, next) {
    try {
      const achievement = await AchievementService.awardAchievement(req.body);
      return sendSuccess(res, achievement, 'Achievement unlocked!', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to award achievement.', 400);
    }
  }

  static async getCertificates(req, res, next) {
    try {
      const studentId = req.params.studentId || req.user?.studentId;
      const certificates = await AchievementService.getStudentCertificates(studentId);
      return sendSuccess(res, certificates);
    } catch (error) {
      next(error);
    }
  }

  static async issueCertificate(req, res, next) {
    try {
      const certificate = await AchievementService.issueCertificate(req.body);
      return sendSuccess(res, certificate, 'Certificate issued successfully.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to issue certificate.', 400);
    }
  }

  static async getEvaluations(req, res, next) {
    try {
      const { studentId, courseId, instructorId } = req.query;
      const evals = await AchievementService.getEvaluations({
        studentId: studentId || (req.user?.role === 'STUDENT' ? req.user.studentId : undefined),
        courseId,
        instructorId: instructorId || (req.user?.role === 'INSTRUCTOR' ? req.user.instructorId : undefined),
      });
      return sendSuccess(res, evals);
    } catch (error) {
      next(error);
    }
  }

  static async submitEvaluation(req, res, next) {
    try {
      const instructorId = req.user?.instructorId || req.body.instructorId;
      if (!instructorId) {
        return sendError(res, 'Only instructors can submit performance evaluations.', 403);
      }
      const evaluation = await AchievementService.submitEvaluation({
        ...req.body,
        instructorId,
      });
      return sendSuccess(res, evaluation, 'Evaluation recorded successfully.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to submit evaluation.', 400);
    }
  }

  static async getLeaderboard(req, res, next) {
    try {
      const leaderboard = await AchievementService.getLeaderboard();
      return sendSuccess(res, leaderboard);
    } catch (error) {
      next(error);
    }
  }

  static async downloadCertificate(req, res, next) {
    try {
      const certificate = await prisma.certificate.findUnique({
        where: { id: req.params.id },
        include: {
          student: true,
          course: true,
        },
      });
      if (!certificate) {
        return sendError(res, 'Certificate not found.', 404);
      }
      return generateCertificatePDF(certificate, res);
    } catch (error) {
      return sendError(res, error.message || 'Failed to generate certificate PDF.', 400);
    }
  }
}
