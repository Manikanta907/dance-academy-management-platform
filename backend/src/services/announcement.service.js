import { prisma } from '../config/db.js';

export class AnnouncementService {
  static async getAll(userRole = 'ALL') {
    const where = {};
    if (userRole !== 'ADMIN') {
      where.OR = [
        { targetRole: 'ALL' },
        { targetRole: userRole },
      ];
    }

    return await prisma.announcement.findMany({
      where,
      orderBy: [{ priority: 'desc' }, { publishedAt: 'desc' }],
    });
  }

  static async create(data) {
    return await prisma.announcement.create({
      data: {
        title: data.title,
        content: data.content,
        targetRole: data.targetRole || 'ALL',
        priority: data.priority || 'MEDIUM',
      },
    });
  }

  static async delete(id) {
    await prisma.announcement.delete({ where: { id } });
    return { success: true, message: 'Announcement deleted.' };
  }
}
