import { prisma } from '../config/db.js';

export class MembershipService {
  static async getPlans() {
    return await prisma.membershipPlan.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { memberships: true } },
      },
      orderBy: { durationMonths: 'asc' },
    });
  }

  static async createPlan(data) {
    return await prisma.membershipPlan.create({
      data: {
        name: data.name,
        durationMonths: Number(data.durationMonths),
        price: Number(data.price),
        benefits: data.benefits,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
    });
  }

  static async assignToStudent(data) {
    const { studentId, planId, startDate = new Date() } = data;
    const plan = await prisma.membershipPlan.findUnique({ where: { id: planId } });
    if (!plan) throw new Error('Membership plan not found.');

    const start = new Date(startDate);
    const end = new Date(start);
    end.setMonth(end.getMonth() + plan.durationMonths);

    return await prisma.studentMembership.create({
      data: {
        studentId,
        planId,
        startDate: start,
        endDate: end,
        status: 'ACTIVE',
      },
      include: {
        plan: true,
        student: true,
      },
    });
  }

  static async getStudentMemberships(studentId) {
    return await prisma.studentMembership.findMany({
      where: studentId ? { studentId } : {},
      orderBy: { createdAt: 'desc' },
      include: {
        plan: true,
        student: { select: { id: true, studentId: true, fullName: true, email: true, phone: true } },
      },
    });
  }
}
