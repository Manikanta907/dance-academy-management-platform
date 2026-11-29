import { prisma } from '../config/db.js';

export class EventService {
  static async getAll() {
    return await prisma.event.findMany({
      orderBy: { eventDate: 'asc' },
      include: {
        _count: { select: { registrations: true } },
      },
    });
  }

  static async getById(id) {
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        registrations: {
          include: {
            student: { select: { id: true, studentId: true, fullName: true, email: true, phone: true } },
          },
        },
      },
    });

    if (!event) throw new Error('Event not found.');
    return event;
  }

  static async create(data) {
    return await prisma.event.create({
      data: {
        title: data.title,
        eventType: data.eventType || 'Workshop',
        description: data.description,
        eventDate: new Date(data.eventDate),
        venue: data.venue,
        capacity: Number(data.capacity) || 100,
        fee: Number(data.fee) || 0,
        image: data.image || null,
        status: data.status || 'UPCOMING',
      },
    });
  }

  static async registerStudent(eventId, studentId) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { _count: { select: { registrations: true } } },
    });

    if (!event) throw new Error('Event not found.');
    if (event._count.registrations >= event.capacity) {
      throw new Error('This event has reached full capacity.');
    }

    const existing = await prisma.eventRegistration.findUnique({
      where: {
        eventId_studentId: { eventId, studentId },
      },
    });

    if (existing) {
      throw new Error('Student is already registered for this event.');
    }

    return await prisma.eventRegistration.create({
      data: {
        eventId,
        studentId,
        status: 'CONFIRMED',
      },
      include: { event: true, student: true },
    });
  }
}
