import crypto from 'crypto';
import { prisma } from '../config/db.js';

export class AttendanceService {
  static async getBySession(sessionId) {
    const session = await prisma.classSession.findUnique({
      where: { id: sessionId },
      include: {
        batch: {
          include: {
            course: { select: { id: true, title: true } },
            enrollments: {
              where: { status: 'ACTIVE' },
              include: {
                student: {
                  select: { id: true, studentId: true, fullName: true, email: true, phone: true, profileImage: true },
                },
              },
              orderBy: { student: { fullName: 'asc' } },
            },
          },
        },
        instructor: { select: { id: true, fullName: true } },
        attendances: {
          include: {
            student: { select: { id: true, studentId: true, fullName: true, email: true, phone: true, profileImage: true } },
          },
        },
      },
    });

    if (!session) throw new Error('Class session not found.');

    const attendanceMap = new Map();
    session.attendances.forEach((att) => {
      attendanceMap.set(att.studentId, att);
    });

    // Merge enrolled students with their attendance status
    const studentRecords = session.batch.enrollments.map((enr) => {
      const att = attendanceMap.get(enr.student.id);
      return {
        student: enr.student,
        attendanceId: att ? att.id : null,
        isMarked: Boolean(att),
        status: att ? att.status : 'ABSENT',
        markedVia: att ? att.markedVia : null,
        markedAt: att ? att.markedAt : null,
        remarks: att ? att.remarks : '',
      };
    });

    return {
      session: {
        id: session.id,
        title: session.title,
        startTime: session.startTime,
        endTime: session.endTime,
        batchId: session.batch.id,
        batchName: session.batch.name,
        courseTitle: session.batch.course?.title || '',
        instructorName: session.instructor?.fullName || '',
      },
      records: studentRecords,
    };
  }

  static async startRollCall({ batchId, title, user }) {
    const batch = await prisma.batch.findUnique({
      where: { id: batchId },
      include: {
        course: { select: { id: true, title: true } },
        classroom: { select: { id: true, name: true } },
        instructor: { select: { id: true, fullName: true } },
      },
    });

    if (!batch) {
      throw new Error('Batch not found.');
    }

    if (user?.role === 'INSTRUCTOR' && user?.instructorId && batch.instructorId !== user.instructorId) {
      throw new Error('You can only start roll call for your own assigned batches.');
    }

    const now = new Date();
    const windowStart = new Date(now.getTime() - 60 * 60 * 1000);
    const windowEnd = new Date(now.getTime() + 60 * 60 * 1000);

    // Check if an active session already exists around right now for this batch
    const activeSession = await prisma.classSession.findFirst({
      where: {
        batchId,
        status: { not: 'CANCELLED' },
        startTime: { lte: windowEnd },
        endTime: { gte: windowStart },
      },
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
      },
      orderBy: { startTime: 'desc' },
    });

    if (activeSession) {
      return {
        resumed: true,
        session: activeSession,
        message: `Resumed active session "${activeSession.title}" for roll call.`,
      };
    }

    const endTime = new Date(now.getTime() + 60 * 60 * 1000);
    const qrToken = `QR-${crypto.randomBytes(12).toString('hex').toUpperCase()}`;
    const qrExpiresAt = new Date(endTime.getTime() + 60 * 60 * 1000);
    const sessionTitle = title?.trim() || `Roll Call — ${batch.name}`;

    const createdSession = await prisma.classSession.create({
      data: {
        batchId: batch.id,
        instructorId: batch.instructorId,
        classroomId: batch.classroomId,
        title: sessionTitle,
        startTime: now,
        endTime,
        status: 'SCHEDULED',
        qrToken,
        qrExpiresAt,
      },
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
      },
    });

    return {
      resumed: false,
      session: createdSession,
      message: `Roll call session "${createdSession.title}" started!`,
    };
  }

  static async markAttendanceBatch(sessionId, records) {
    const session = await prisma.classSession.findUnique({ where: { id: sessionId } });
    if (!session) throw new Error('Class session not found.');

    const operations = records.map((rec) => {
      return prisma.attendance.upsert({
        where: {
          classSessionId_studentId: {
            classSessionId: sessionId,
            studentId: rec.studentId,
          },
        },
        update: {
          status: rec.status,
          remarks: rec.remarks || null,
          markedVia: 'MANUAL',
          markedAt: new Date(),
        },
        create: {
          classSessionId: sessionId,
          studentId: rec.studentId,
          status: rec.status,
          remarks: rec.remarks || null,
          markedVia: 'MANUAL',
        },
      });
    });

    return await prisma.$transaction(operations);
  }

  static async markViaQr(studentId, qrToken) {
    if (!qrToken) throw new Error('QR Token is required.');

    // 1. Find session by QR token
    const session = await prisma.classSession.findUnique({
      where: { qrToken },
      include: { batch: true },
    });

    if (!session) {
      throw new Error('Invalid or unrecognised QR token.');
    }

    // 2. Verify token expiry
    const now = new Date();
    if (session.qrExpiresAt && session.qrExpiresAt < now) {
      throw new Error('This QR attendance code has expired.');
    }

    // 3. Verify student enrollment in batch
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        studentId,
        batchId: session.batchId,
        status: 'ACTIVE',
      },
    });

    if (!enrollment) {
      throw new Error(`You are not enrolled in "${session.batch.name}". Only enrolled students can mark attendance.`);
    }

    // 4. Check duplicate attendance
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        classSessionId_studentId: {
          classSessionId: session.id,
          studentId,
        },
      },
    });

    if (existingAttendance) {
      return {
        alreadyMarked: true,
        attendance: existingAttendance,
        message: 'Your attendance for this session was already recorded.',
      };
    }

    // 5. Determine whether present or late (if more than 20 mins after start)
    const sessionStart = new Date(session.startTime);
    const diffMinutes = (now.getTime() - sessionStart.getTime()) / (1000 * 60);
    const status = diffMinutes > 20 ? 'LATE' : 'PRESENT';

    const attendance = await prisma.attendance.create({
      data: {
        classSessionId: session.id,
        studentId,
        status,
        markedVia: 'QR',
        remarks: status === 'LATE' ? 'Late check-in via QR scan' : 'Punctual QR check-in',
      },
      include: {
        classSession: { include: { batch: { include: { course: true } } } },
      },
    });

    return {
      alreadyMarked: false,
      attendance,
      message: `Attendance marked successfully as ${status}!`,
    };
  }

  static async getStudentAttendance(studentId) {
    const records = await prisma.attendance.findMany({
      where: { studentId },
      include: {
        classSession: {
          include: {
            batch: { include: { course: true } },
            classroom: true,
            instructor: true,
          },
        },
      },
      orderBy: { markedAt: 'desc' },
    });

    const total = records.length;
    const present = records.filter((r) => r.status === 'PRESENT').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;

    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    return {
      total,
      present,
      late,
      absent,
      rate,
      records,
    };
  }
}
