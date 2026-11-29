import { prisma } from '../config/db.js';

export class SearchService {
  static async globalSearch(query) {
    if (!query || query.trim().length < 2) {
      return { students: [], instructors: [], courses: [], batches: [], events: [] };
    }

    const q = query.trim();

    const [students, instructors, courses, batches, events] = await Promise.all([
      prisma.student.findMany({
        where: {
          OR: [
            { fullName: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
            { studentId: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, studentId: true, fullName: true, email: true, profileImage: true },
      }),
      prisma.instructor.findMany({
        where: {
          OR: [
            { fullName: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
            { specialization: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, instructorId: true, fullName: true, specialization: true, profileImage: true },
      }),
      prisma.course.findMany({
        where: {
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { courseCode: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, courseCode: true, title: true, fee: true, thumbnail: true },
      }),
      prisma.batch.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { batchCode: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, batchCode: true, name: true, status: true },
      }),
      prisma.event.findMany({
        where: {
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { venue: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, title: true, eventDate: true, venue: true },
      }),
    ]);

    return {
      students,
      instructors,
      courses,
      batches,
      events,
    };
  }
}
