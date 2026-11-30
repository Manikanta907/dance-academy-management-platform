import bcrypt from 'bcryptjs';
import { prisma } from '../config/db.js';
import { signAccessToken, signRefreshToken } from '../utils/jwt.js';
import { generateStudentId, generateInstructorId } from '../utils/idGenerator.js';

export class AuthService {
  static async register(data) {
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) {
      throw new Error('An account with this email address already exists. Please sign in instead.');
    }

    if (!data.role || data.role === 'STUDENT') {
      const existingStudent = await prisma.student.findUnique({
        where: { email: data.email },
      });
      if (existingStudent) {
        throw new Error('A student profile with this email address already exists. Please sign in instead.');
      }
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);
    const role = data.role || 'STUDENT';

    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          role,
        },
      });

      if (role === 'STUDENT') {
        const studentId = await generateStudentId();
        await tx.student.create({
          data: {
            studentId,
            userId: createdUser.id,
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
          },
        });
      } else if (role === 'INSTRUCTOR') {
        const instructorId = await generateInstructorId();
        await tx.instructor.create({
          data: {
            instructorId,
            userId: createdUser.id,
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            specialization: data.specialization || 'General Dance Instructor',
            experienceYears: data.experienceYears || 1,
          },
        });
      }

      return createdUser;
    });

    const fullUser = await AuthService.getUserProfile(user.id);
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      studentId: fullUser?.student?.id,
      instructorId: fullUser?.instructor?.id,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    return { user: fullUser, accessToken, refreshToken };
  }

  static async login(email, password) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        student: true,
        instructor: true,
      },
    });

    if (!user || !user.isActive) {
      throw new Error('Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password.');
    }

    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      studentId: user.student?.id,
      instructorId: user.instructor?.id,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const { passwordHash: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, accessToken, refreshToken };
  }

  static async getUserProfile(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        student: {
          include: {
            enrollments: { include: { course: true, batch: true } },
            memberships: { include: { plan: true } },
          },
        },
        instructor: {
          include: {
            courses: true,
            batches: true,
          },
        },
      },
    });

    if (!user) return null;
    const { passwordHash: _, ...safeUser } = user;
    return safeUser;
  }

  static async changePassword(userId, currentPassword, newPassword) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User account not found.');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new Error('Current password is incorrect. Please verify and try again.');
    }

    if (currentPassword === newPassword) {
      throw new Error('New password cannot be the same as your current password.');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    return { success: true, message: 'Password has been updated successfully.' };
  }
}
