import { prisma } from '../config/db.js';

export class BatchService {
  static async getAll(params = {}) {
    const where = {};
    if (params.courseId) where.courseId = params.courseId;
    if (params.instructorId) where.instructorId = params.instructorId;
    if (params.status) where.status = params.status;

    return await prisma.batch.findMany({
      where,
      orderBy: { startDate: 'desc' },
      include: {
        course: { select: { id: true, title: true, courseCode: true, fee: true } },
        instructor: { select: { id: true, fullName: true, specialization: true, profileImage: true } },
        classroom: { select: { id: true, name: true, roomNumber: true, capacity: true } },
        _count: {
          select: {
            enrollments: true,
            classSessions: true,
          },
        },
      },
    });
  }

  static async getById(id) {
    const batch = await prisma.batch.findUnique({
      where: { id },
      include: {
        course: true,
        instructor: true,
        classroom: true,
        enrollments: {
          include: {
            student: true,
          },
        },
        classSessions: {
          orderBy: { startTime: 'asc' },
          include: {
            classroom: true,
            _count: { select: { attendances: true } },
          },
        },
      },
    });

    if (!batch) throw new Error('Batch not found.');
    return batch;
  }

  static async create(data) {
    const count = await prisma.batch.count();
    const batchCode = `BAT-${(count + 1).toString().padStart(4, '0')}`;

    return await prisma.batch.create({
      data: {
        batchCode,
        name: data.name,
        courseId: data.courseId,
        instructorId: data.instructorId,
        classroomId: data.classroomId,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        maxCapacity: Number(data.maxCapacity) || 25,
        status: data.status || 'UPCOMING',
      },
      include: {
        course: true,
        instructor: true,
        classroom: true,
      },
    });
  }

  static async update(id, data) {
    const existing = await prisma.batch.findUnique({ where: { id } });
    if (!existing) throw new Error('Batch not found.');

    return await prisma.batch.update({
      where: { id },
      data: {
        name: data.name ?? existing.name,
        courseId: data.courseId ?? existing.courseId,
        instructorId: data.instructorId ?? existing.instructorId,
        classroomId: data.classroomId ?? existing.classroomId,
        startDate: data.startDate ? new Date(data.startDate) : existing.startDate,
        endDate: data.endDate ? new Date(data.endDate) : existing.endDate,
        maxCapacity: data.maxCapacity ? Number(data.maxCapacity) : existing.maxCapacity,
        status: data.status ?? existing.status,
      },
      include: {
        course: true,
        instructor: true,
        classroom: true,
      },
    });
  }

  static async delete(id) {
    const existing = await prisma.batch.findUnique({ where: { id } });
    if (!existing) throw new Error('Batch not found.');

    await prisma.batch.delete({ where: { id } });
    return { success: true, message: 'Batch deleted successfully.' };
  }

  static async getClassrooms() {
    return await prisma.classroom.findMany({
      where: { isActive: true },
      orderBy: { roomNumber: 'asc' },
    });
  }
}
