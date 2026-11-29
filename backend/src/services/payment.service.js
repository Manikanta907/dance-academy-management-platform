import { prisma } from '../config/db.js';
import { generateReceiptNumber } from '../utils/idGenerator.js';

export class PaymentService {
  static async getAll(params = {}) {
    const where = {};
    if (params.studentId) where.studentId = params.studentId;
    if (params.courseId) where.courseId = params.courseId;
    if (params.status) where.status = params.status;
    if (params.paymentMethod) where.paymentMethod = params.paymentMethod;

    if (params.search) {
      where.OR = [
        { receiptNumber: { contains: params.search, mode: 'insensitive' } },
        { transactionRef: { contains: params.search, mode: 'insensitive' } },
        { student: { fullName: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, params.limit || 10);
    const skip = (page - 1) * limit;

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { paidAt: 'desc' },
        include: {
          student: { select: { id: true, studentId: true, fullName: true, email: true, phone: true } },
          course: { select: { id: true, title: true, courseCode: true } },
        },
      }),
      prisma.payment.count({ where }),
    ]);

    return {
      payments,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getById(id) {
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        student: true,
        course: true,
      },
    });

    if (!payment) throw new Error('Payment record not found.');
    return payment;
  }

  static async create(data) {
    const receiptNumber = await generateReceiptNumber();
    const amount = Number(data.amount);
    const discount = Number(data.discount || 0);
    const netAmount = Math.max(0, amount - discount);

    return await prisma.payment.create({
      data: {
        receiptNumber,
        studentId: data.studentId,
        courseId: data.courseId || null,
        amount,
        discount,
        netAmount,
        paymentMethod: data.paymentMethod || 'UPI',
        status: data.status || 'PAID',
        transactionRef: data.transactionRef || null,
        notes: data.notes || null,
        paidAt: data.paidAt ? new Date(data.paidAt) : new Date(),
      },
      include: {
        student: true,
        course: true,
      },
    });
  }

  static async updateStatus(id, status, notes, transactionRef) {
    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new Error('Payment record not found.');

    return await prisma.payment.update({
      where: { id },
      data: {
        status,
        notes: notes !== undefined ? notes : payment.notes,
        transactionRef: transactionRef !== undefined ? transactionRef : payment.transactionRef,
        paidAt: status === 'PAID' ? new Date() : payment.paidAt,
      },
      include: { student: true, course: true },
    });
  }
}
