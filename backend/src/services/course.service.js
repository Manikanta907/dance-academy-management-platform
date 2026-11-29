import { prisma } from '../config/db.js';

export class CourseService {
  static async getAll(params = {}) {
    const where = {};
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
        { courseCode: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.category) {
      where.category = { slug: params.category };
    }
    if (params.difficulty) {
      where.difficultyLevel = params.difficulty;
    }
    if (params.status) {
      where.status = params.status;
    }

    return await prisma.course.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        instructor: { select: { id: true, fullName: true, specialization: true, profileImage: true } },
        batches: {
          select: { id: true, name: true, batchCode: true, startDate: true, endDate: true, currentCount: true, maxCapacity: true, status: true },
        },
        _count: {
          select: {
            enrollments: true,
            batches: true,
            resources: true,
          },
        },
      },
    });
  }

  static async getById(id) {
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        category: true,
        instructor: true,
        batches: {
          include: {
            classroom: true,
            instructor: true,
            classSessions: { orderBy: { startTime: 'asc' } },
          },
        },
        resources: {
          where: { isPublished: true },
          orderBy: { createdAt: 'asc' },
        },
        evaluations: {
          include: { student: { select: { fullName: true, profileImage: true } } },
          take: 5,
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });

    if (!course) throw new Error('Course not found.');
    return course;
  }

  static async create(data) {
    const count = await prisma.course.count();
    const courseCode = `CRS-${(count + 1).toString().padStart(4, '0')}`;

    return await prisma.course.create({
      data: {
        courseCode,
        title: data.title,
        description: data.description,
        categoryId: data.categoryId,
        instructorId: data.instructorId || null,
        difficultyLevel: data.difficultyLevel || 'BEGINNER',
        durationWeeks: Number(data.durationWeeks) || 8,
        fee: Number(data.fee),
        capacity: Number(data.capacity) || 25,
        thumbnail: data.thumbnail,
        status: data.status || 'ACTIVE',
      },
      include: {
        category: true,
        instructor: true,
      },
    });
  }

  static async update(id, data) {
    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) throw new Error('Course not found.');

    return await prisma.course.update({
      where: { id },
      data: {
        title: data.title ?? existing.title,
        description: data.description ?? existing.description,
        categoryId: data.categoryId ?? existing.categoryId,
        instructorId: data.instructorId !== undefined ? data.instructorId : existing.instructorId,
        difficultyLevel: data.difficultyLevel ?? existing.difficultyLevel,
        durationWeeks: data.durationWeeks ? Number(data.durationWeeks) : existing.durationWeeks,
        fee: data.fee !== undefined ? Number(data.fee) : existing.fee,
        capacity: data.capacity ? Number(data.capacity) : existing.capacity,
        thumbnail: data.thumbnail ?? existing.thumbnail,
        status: data.status ?? existing.status,
      },
      include: {
        category: true,
        instructor: true,
      },
    });
  }

  static async delete(id) {
    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) throw new Error('Course not found.');

    await prisma.course.delete({ where: { id } });
    return { success: true, message: 'Course deleted successfully.' };
  }

  static async getCategories() {
    return await prisma.danceCategory.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { courses: true } },
      },
      orderBy: { name: 'asc' },
    });
  }
}
