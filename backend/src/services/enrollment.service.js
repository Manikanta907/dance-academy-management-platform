import { prisma } from '../config/db.js';
import { generateEnrollmentNumber } from '../utils/idGenerator.js';

export class EnrollmentService {
  static async getAll(params = {}) {
    const where = {};
    if (params.studentId) where.studentId = params.studentId;
    if (params.batchId) where.batchId = params.batchId;
    if (params.courseId) where.courseId = params.courseId;
    if (params.status) where.status = params.status;

    return await prisma.enrollment.findMany({
      where,
      orderBy: { enrolledAt: 'desc' },
      include: {
        student: { select: { id: true, studentId: true, fullName: true, email: true, phone: true, profileImage: true } },
        course: { select: { id: true, courseCode: true, title: true, fee: true } },
        batch: {
          select: {
            id: true,
            batchCode: true,
            name: true,
            startDate: true,
            endDate: true,
            instructor: { select: { id: true, fullName: true } },
            classroom: { select: { id: true, name: true, roomNumber: true } },
          },
        },
      },
    });
  }

  static async enroll(data) {
    const { studentId, courseId, batchId, status = 'ACTIVE' } = data;

    // 1. Check duplicate active enrollment
    const existing = await prisma.enrollment.findFirst({
      where: {
        studentId,
        batchId,
        status: { in: ['ACTIVE', 'PENDING'] },
      },
    });

    if (existing) {
      throw new Error('Student is already actively enrolled in this batch.');
    }

    // 2. Perform enrollment inside transaction with capacity check
    return await prisma.$transaction(async (tx) => {
      const batch = await tx.batch.findUnique({
        where: { id: batchId },
        include: { _count: { select: { enrollments: { where: { status: 'ACTIVE' } } } } },
      });

      if (!batch) throw new Error('Selected batch not found.');

      if (batch._count.enrollments >= batch.maxCapacity) {
        throw new Error(`Batch capacity reached (${batch.maxCapacity} seats full). Cannot enroll more students.`);
      }

      const enrollmentNumber = await generateEnrollmentNumber();

      const enrollment = await tx.enrollment.create({
        data: {
          enrollmentNumber,
          studentId,
          courseId,
          batchId,
          status,
        },
        include: {
          student: true,
          course: true,
          batch: true,
        },
      });

      // Update current count on batch
      await tx.batch.update({
        where: { id: batchId },
        data: { currentCount: { increment: 1 } },
      });

      return enrollment;
    });
  }

  static async updateStatus(id, newStatus) {
    const enrollment = await prisma.enrollment.findUnique({ where: { id } });
    if (!enrollment) throw new Error('Enrollment record not found.');

    const oldStatus = enrollment.status;

    return await prisma.$transaction(async (tx) => {
      const updated = await tx.enrollment.update({
        where: { id },
        data: { status: newStatus },
        include: { student: true, course: true, batch: true },
      });

      // Adjust batch count if moving to/from ACTIVE
      if (oldStatus !== 'ACTIVE' && newStatus === 'ACTIVE') {
        await tx.batch.update({
          where: { id: enrollment.batchId },
          data: { currentCount: { increment: 1 } },
        });
      } else if (oldStatus === 'ACTIVE' && (newStatus === 'CANCELLED' || newStatus === 'COMPLETED')) {
        await tx.batch.update({
          where: { id: enrollment.batchId },
          data: { currentCount: { decrement: 1 } },
        });
      }

      return updated;
    });
  }

  static async cancel(id) {
    return await EnrollmentService.updateStatus(id, 'CANCELLED');
  }
}
