import { prisma } from '../config/db.js';

export class ResourceService {
  static async getAll(courseId) {
    const where = courseId ? { courseId } : {};
    return await prisma.learningResource.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        course: { select: { id: true, title: true, courseCode: true } },
      },
    });
  }

  static async create(data) {
    return await prisma.learningResource.create({
      data: {
        courseId: data.courseId,
        title: data.title,
        description: data.description || null,
        videoUrl: data.videoUrl,
        fileType: data.fileType || 'video/mp4',
        durationMinutes: Number(data.durationMinutes) || 15,
        isPublished: data.isPublished !== undefined ? data.isPublished : true,
      },
      include: { course: true },
    });
  }

  static async delete(id) {
    await prisma.learningResource.delete({ where: { id } });
    return { success: true, message: 'Resource removed successfully.' };
  }
}
