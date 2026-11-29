import { prisma } from '../config/db.js';
import { generateStudentId } from '../utils/idGenerator.js';
import bcrypt from 'bcryptjs';

export class StudentService {
  static async getAll(params = {}) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, params.limit || 10);
    const skip = (page - 1) * limit;

    const where = {};
    if (params.search) {
      where.OR = [
        { fullName: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { studentId: { contains: params.search, mode: 'insensitive' } },
        { phone: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.status) {
      where.accountStatus = params.status;
    }

    const orderBy = {};
    const sortField = params.sortBy || 'createdAt';
    orderBy[sortField] = params.sortOrder || 'desc';

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          user: { select: { isActive: true, avatar: true } },
          enrollments: {
            include: {
              course: { select: { id: true, title: true, courseCode: true } },
              batch: { select: { id: true, name: true, batchCode: true } },
            },
          },
          _count: {
            select: {
              enrollments: true,
              attendances: true,
              payments: true,
              achievements: true,
            },
          },
        },
      }),
      prisma.student.count({ where }),
    ]);

    return {
      students,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getById(id) {
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, role: true, isActive: true, avatar: true, createdAt: true } },
        enrollments: {
          include: {
            course: true,
            batch: { include: { instructor: true, classroom: true } },
          },
        },
        attendances: {
          include: {
            classSession: { include: { batch: true } },
          },
          orderBy: { markedAt: 'desc' },
          take: 20,
        },
        payments: {
          include: { course: true },
          orderBy: { paidAt: 'desc' },
        },
        memberships: {
          include: { plan: true },
          orderBy: { createdAt: 'desc' },
        },
        evaluations: {
          include: { course: true, instructor: true },
          orderBy: { evaluatedAt: 'desc' },
        },
        achievements: {
          orderBy: { unlockedAt: 'desc' },
        },
        certificates: {
          include: { course: true },
          orderBy: { issueDate: 'desc' },
        },
        eventRegistrations: {
          include: { event: true },
        },
      },
    });

    if (!student) {
      throw new Error('Student not found.');
    }

    const totalAttendances = await prisma.attendance.count({ where: { studentId: id } });
    const presentAttendances = await prisma.attendance.count({
      where: {
        studentId: id,
        status: { in: ['PRESENT', 'LATE'] },
      },
    });

    const attendanceRate = totalAttendances > 0 ? Math.round((presentAttendances / totalAttendances) * 100) : 0;

    return { ...student, attendanceRate, totalAttendances };
  }

  static async create(data) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new Error('Email address already registered.');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password || 'DanceStudent@2026', salt);
    const studentId = await generateStudentId();

    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          role: 'STUDENT',
          avatar: data.profileImage || null,
        },
      });

      const student = await tx.student.create({
        data: {
          studentId,
          userId: user.id,
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
          gender: data.gender || null,
          address: data.address || null,
          emergencyContact: data.emergencyContact || null,
          profileImage: data.profileImage || null,
          accountStatus: 'ACTIVE',
        },
      });

      return student;
    });
  }

  static async update(id, data) {
    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) throw new Error('Student not found.');

    return await prisma.student.update({
      where: { id },
      data: {
        fullName: data.fullName ?? student.fullName,
        phone: data.phone ?? student.phone,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : student.dateOfBirth,
        gender: data.gender ?? student.gender,
        address: data.address ?? student.address,
        emergencyContact: data.emergencyContact ?? student.emergencyContact,
        profileImage: data.profileImage ?? student.profileImage,
        accountStatus: data.accountStatus ?? student.accountStatus,
      },
    });
  }

  static async delete(id) {
    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) throw new Error('Student not found.');

    await prisma.user.delete({ where: { id: student.userId } });
    return { success: true, message: 'Student and associated user account deleted.' };
  }
}
