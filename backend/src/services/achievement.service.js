import { prisma } from '../config/db.js';
import { generateCertificateNumber } from '../utils/idGenerator.js';

export class AchievementService {
  static async getStudentAchievements(studentId) {
    return await prisma.achievement.findMany({
      where: { studentId },
      orderBy: { unlockedAt: 'desc' },
    });
  }

  static async awardAchievement(data) {
    return await prisma.achievement.create({
      data: {
        studentId: data.studentId,
        title: data.title,
        description: data.description,
        badgeType: data.badgeType || 'GOLD',
        icon: data.icon || 'Award',
      },
    });
  }

  static async getStudentCertificates(studentId) {
    return await prisma.certificate.findMany({
      where: studentId ? { studentId } : {},
      orderBy: { issueDate: 'desc' },
      include: {
        student: { select: { id: true, studentId: true, fullName: true, email: true } },
        course: { select: { id: true, title: true, courseCode: true } },
      },
    });
  }

  static async issueCertificate(data) {
    const certificateNumber = await generateCertificateNumber(data.courseCode || 'DANCE');
    return await prisma.certificate.create({
      data: {
        certificateNumber,
        studentId: data.studentId,
        courseId: data.courseId,
        title: data.title,
        issueDate: data.issueDate ? new Date(data.issueDate) : new Date(),
        pdfUrl: data.pdfUrl || null,
      },
      include: { student: true, course: true },
    });
  }

  static async getEvaluations(params = {}) {
    const where = {};
    if (params.studentId) where.studentId = params.studentId;
    if (params.courseId) where.courseId = params.courseId;
    if (params.instructorId) where.instructorId = params.instructorId;

    return await prisma.performanceEvaluation.findMany({
      where,
      orderBy: { evaluatedAt: 'desc' },
      include: {
        student: { select: { id: true, studentId: true, fullName: true, profileImage: true } },
        course: { select: { id: true, title: true, courseCode: true } },
        instructor: { select: { id: true, fullName: true, specialization: true } },
      },
    });
  }

  static async submitEvaluation(data) {
    const rhythm = Number(data.rhythmScore) || 80;
    const technique = Number(data.techniqueScore) || 80;
    const expression = Number(data.expressionScore) || 80;
    const overallScore = Math.round((rhythm + technique + expression) / 3);

    return await prisma.performanceEvaluation.create({
      data: {
        studentId: data.studentId,
        courseId: data.courseId,
        instructorId: data.instructorId,
        rhythmScore: rhythm,
        techniqueScore: technique,
        expressionScore: expression,
        overallScore,
        feedbackNotes: data.feedbackNotes || null,
      },
      include: { student: true, course: true, instructor: true },
    });
  }

  static async getLeaderboard() {
    // Aggregated top students by evaluation scores and attendance
    const students = await prisma.student.findMany({
      where: { accountStatus: 'ACTIVE' },
      include: {
        evaluations: true,
        attendances: true,
        achievements: true,
      },
    });

    const leaderboard = students.map((s) => {
      const avgEval = s.evaluations.length > 0
        ? Math.round(s.evaluations.reduce((sum, e) => sum + e.overallScore, 0) / s.evaluations.length)
        : 75;
      const totalPoints = avgEval * 10 + s.attendances.length * 5 + s.achievements.length * 50;

      return {
        id: s.id,
        studentId: s.studentId,
        fullName: s.fullName,
        profileImage: s.profileImage,
        score: avgEval,
        points: totalPoints,
        achievementCount: s.achievements.length,
        rank: 0,
      };
    });

    leaderboard.sort((a, b) => b.points - a.points);
    leaderboard.forEach((item, idx) => {
      item.rank = idx + 1;
    });

    return leaderboard.slice(0, 10);
  }
}
