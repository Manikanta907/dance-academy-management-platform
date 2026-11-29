import { prisma } from '../config/db.js';
import { generateInstructorId } from '../utils/idGenerator.js';
import bcrypt from 'bcryptjs';

export class InstructorService {
  static async getAll(params = {}) {
    const where = {};
    if (params.search) {
      where.OR = [
        { fullName: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { instructorId: { contains: params.search, mode: 'insensitive' } },
        { specialization: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.status) {
      where.accountStatus = params.status;
    }

    return await prisma.instructor.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { isActive: true, avatar: true } },
        courses: { select: { id: true, title: true, courseCode: true, fee: true } },
        batches: { select: { id: true, name: true, batchCode: true, currentCount: true, maxCapacity: true } },
        _count: {
          select: {
            courses: true,
            batches: true,
            classSessions: true,
            evaluations: true,
          },
        },
      },
    });
  }

  static async getById(id) {
    const instructor = await prisma.instructor.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, isActive: true, avatar: true } },
        courses: {
          include: { category: true, _count: { select: { enrollments: true } } },
        },
        batches: {
          include: {
            course: true,
            classroom: true,
            _count: { select: { enrollments: true } },
          },
        },
        classSessions: {
          include: { batch: true, classroom: true },
          orderBy: { startTime: 'desc' },
          take: 20,
        },
        evaluations: {
          include: { student: true, course: true },
          orderBy: { evaluatedAt: 'desc' },
          take: 15,
        },
      },
    });

    if (!instructor) throw new Error('Instructor not found.');
    return instructor;
  }

  static async create(data) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new Error('Email address already registered.');

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password || 'DanceInstructor@2026', salt);
    const instructorId = await generateInstructorId();

    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          role: 'INSTRUCTOR',
          avatar: data.profileImage || null,
        },
      });

      const instructor = await tx.instructor.create({
        data: {
          instructorId,
          userId: user.id,
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          specialization: data.specialization,
          experienceYears: data.experienceYears || 1,
          bio: data.bio || null,
          profileImage: data.profileImage || null,
          accountStatus: 'ACTIVE',
        },
      });

      return instructor;
    });
  }

  static async update(id, data) {
    const instructor = await prisma.instructor.findUnique({ where: { id } });
    if (!instructor) throw new Error('Instructor not found.');

    return await prisma.instructor.update({
      where: { id },
      data: {
        fullName: data.fullName ?? instructor.fullName,
        phone: data.phone ?? instructor.phone,
        specialization: data.specialization ?? instructor.specialization,
        experienceYears: data.experienceYears ?? instructor.experienceYears,
        bio: data.bio ?? instructor.bio,
        profileImage: data.profileImage ?? instructor.profileImage,
        accountStatus: data.accountStatus ?? instructor.accountStatus,
      },
    });
  }

  static async delete(id) {
    const instructor = await prisma.instructor.findUnique({ where: { id } });
    if (!instructor) throw new Error('Instructor not found.');

    await prisma.user.delete({ where: { id: instructor.userId } });
    return { success: true, message: 'Instructor profile and user account deleted.' };
  }
}
