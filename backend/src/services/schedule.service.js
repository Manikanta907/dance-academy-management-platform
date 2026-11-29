import { prisma } from '../config/db.js';
import { detectScheduleConflicts } from '../utils/conflictDetector.js';
import crypto from 'crypto';
import QRCode from 'qrcode';

export class ScheduleService {
  static async getAll(params = {}) {
    const where = {};
    if (params.batchId) where.batchId = params.batchId;
    if (params.instructorId) where.instructorId = params.instructorId;
    if (params.classroomId) where.classroomId = params.classroomId;
    if (params.status) where.status = params.status;

    if (params.startDate && params.endDate) {
      where.startTime = {
        gte: new Date(params.startDate),
        lte: new Date(params.endDate),
      };
    }

    return await prisma.classSession.findMany({
      where,
      orderBy: { startTime: 'asc' },
      include: {
        batch: {
          select: {
            id: true,
            name: true,
            batchCode: true,
            course: { select: { id: true, title: true, courseCode: true } },
          },
        },
        instructor: { select: { id: true, fullName: true, specialization: true } },
        classroom: { select: { id: true, name: true, roomNumber: true } },
        _count: { select: { attendances: true } },
      },
    });
  }

  static async getById(id) {
    const session = await prisma.classSession.findUnique({
      where: { id },
      include: {
        batch: {
          include: {
            course: true,
            enrollments: {
              where: { status: 'ACTIVE' },
              include: { student: true },
            },
          },
        },
        instructor: true,
        classroom: true,
        attendances: {
          include: { student: true },
        },
      },
    });

    if (!session) throw new Error('Class session not found.');
    return session;
  }

  static async create(data) {
    const conflictCheck = await detectScheduleConflicts({
      batchId: data.batchId,
      instructorId: data.instructorId,
      classroomId: data.classroomId,
      startTime: data.startTime,
      endTime: data.endTime,
    });

    if (conflictCheck.hasConflict) {
      throw new Error(`Schedule Conflict: ${conflictCheck.reason}`);
    }

    const qrToken = `QR-${crypto.randomBytes(12).toString('hex').toUpperCase()}`;
    const qrExpiresAt = new Date(new Date(data.endTime).getTime() + 1000 * 60 * 60); // 1 hour after class ends

    return await prisma.classSession.create({
      data: {
        batchId: data.batchId,
        instructorId: data.instructorId,
        classroomId: data.classroomId,
        title: data.title,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        status: data.status || 'SCHEDULED',
        qrToken,
        qrExpiresAt,
      },
      include: {
        batch: { include: { course: true } },
        instructor: true,
        classroom: true,
      },
    });
  }

  static async update(id, data) {
    const existing = await prisma.classSession.findUnique({ where: { id } });
    if (!existing) throw new Error('Class session not found.');

    const startTime = data.startTime ? new Date(data.startTime) : existing.startTime;
    const endTime = data.endTime ? new Date(data.endTime) : existing.endTime;
    const batchId = data.batchId || existing.batchId;
    const instructorId = data.instructorId || existing.instructorId;
    const classroomId = data.classroomId || existing.classroomId;

    const conflictCheck = await detectScheduleConflicts({
      batchId,
      instructorId,
      classroomId,
      startTime,
      endTime,
      excludeSessionId: id,
    });

    if (conflictCheck.hasConflict) {
      throw new Error(`Schedule Conflict: ${conflictCheck.reason}`);
    }

    return await prisma.classSession.update({
      where: { id },
      data: {
        batchId,
        instructorId,
        classroomId,
        title: data.title ?? existing.title,
        startTime,
        endTime,
        status: data.status ?? existing.status,
      },
      include: {
        batch: { include: { course: true } },
        instructor: true,
        classroom: true,
      },
    });
  }

  static async delete(id) {
    const existing = await prisma.classSession.findUnique({ where: { id } });
    if (!existing) throw new Error('Class session not found.');

    await prisma.classSession.delete({ where: { id } });
    return { success: true, message: 'Class session removed.' };
  }

  static async generateQrCode(sessionId) {
    const session = await prisma.classSession.findUnique({
      where: { id: sessionId },
      include: { batch: { include: { course: true } }, classroom: true },
    });

    if (!session) throw new Error('Class session not found.');

    // Generate or refresh token if expired
    let token = session.qrToken;
    const now = new Date();
    if (!token || !session.qrExpiresAt || session.qrExpiresAt < now) {
      token = `QR-${crypto.randomBytes(16).toString('hex').toUpperCase()}`;
      const expiresAt = new Date(session.endTime.getTime() + 1000 * 60 * 120);
      await prisma.classSession.update({
        where: { id: sessionId },
        data: { qrToken: token, qrExpiresAt: expiresAt },
      });
    }

    // Generate data URL QR
    const qrDataUrl = await QRCode.toDataURL(token, {
      width: 350,
      margin: 2,
      color: {
        dark: '#1E1B4B',
        light: '#FFFFFF',
      },
    });

    return {
      sessionId: session.id,
      sessionTitle: session.title,
      courseName: session.batch.course.title,
      room: session.classroom.name,
      qrToken: token,
      qrDataUrl,
      expiresAt: session.qrExpiresAt,
    };
  }
}
