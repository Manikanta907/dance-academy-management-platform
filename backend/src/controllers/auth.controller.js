import { AuthService } from '../services/auth.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { verifyRefreshToken, signAccessToken, signRefreshToken } from '../utils/jwt.js';
import { prisma } from '../config/db.js';

export class AuthController {
  static async register(req, res, next) {
    try {
      const result = await AuthService.register(req.body);
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      return sendSuccess(res, result, 'Registration successful.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Registration failed.', 400);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password);
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      return sendSuccess(res, result, 'Login successful.');
    } catch (error) {
      return sendError(res, error.message || 'Authentication failed.', 401);
    }
  }

  static async refreshToken(req, res, next) {
    try {
      const token = req.cookies?.refreshToken || req.body?.refreshToken;
      if (!token) {
        return sendError(res, 'Refresh token required.', 401);
      }

      const decoded = verifyRefreshToken(token);
      const user = await AuthService.getUserProfile(decoded.userId);
      if (!user) {
        return sendError(res, 'User no longer exists.', 401);
      }

      const payload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        studentId: user.student?.id,
        instructorId: user.instructor?.id,
      };

      const newAccessToken = signAccessToken(payload);
      const newRefreshToken = signRefreshToken(payload);

      res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return sendSuccess(res, { accessToken: newAccessToken, refreshToken: newRefreshToken, user });
    } catch (error) {
      return sendError(res, 'Invalid or expired refresh token.', 401);
    }
  }

  static async getMe(req, res, next) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized.', 401);
      }
      const user = await AuthService.getUserProfile(req.user.userId);
      if (!user) {
        return sendError(res, 'User not found.', 404);
      }
      return sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  }

  static async logout(req, res) {
    res.clearCookie('refreshToken');
    return sendSuccess(res, null, 'Successfully logged out.');
  }

  static async updateProfile(req, res, next) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized.', 401);
      const { fullName, phone, address, emergencyContact, profileImage, bio, specialization } = req.body;

      if (req.user.role === 'STUDENT' && req.user.studentId) {
        await prisma.student.update({
          where: { id: req.user.studentId },
          data: {
            fullName,
            phone,
            address,
            emergencyContact,
            profileImage,
          },
        });
      } else if (req.user.role === 'INSTRUCTOR' && req.user.instructorId) {
        await prisma.instructor.update({
          where: { id: req.user.instructorId },
          data: {
            fullName,
            phone,
            bio,
            specialization,
            profileImage,
          },
        });
      }

      const updated = await AuthService.getUserProfile(req.user.userId);
      return sendSuccess(res, updated, 'Profile updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async changePassword(req, res, next) {
    try {
      if (!req.user?.userId) return sendError(res, 'Unauthorized.', 401);
      const { currentPassword, newPassword } = req.body;
      const result = await AuthService.changePassword(req.user.userId, currentPassword, newPassword);
      return sendSuccess(res, null, result.message);
    } catch (error) {
      return sendError(res, error.message || 'Failed to change password.', 400);
    }
  }
}
