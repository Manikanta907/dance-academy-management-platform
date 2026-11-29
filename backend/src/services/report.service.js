import { prisma } from '../config/db.js';
import { exportToExcel } from '../utils/excelGenerator.js';

export class ReportService {
  static async getEnrollmentReport(params = {}) {
    const where = {};
    if (params.startDate && params.endDate) {
      where.enrolledAt = {
        gte: new Date(params.startDate),
        lte: new Date(params.endDate),
      };
    }

    const enrollments = await prisma.enrollment.findMany({
      where,
      orderBy: { enrolledAt: 'desc' },
      include: {
        student: true,
        course: true,
        batch: true,
      },
    });

    return enrollments.map((e) => ({
      enrollmentNumber: e.enrollmentNumber,
      studentName: e.student.fullName,
      studentId: e.student.studentId,
      studentEmail: e.student.email,
      courseTitle: e.course.title,
      batchName: e.batch.name,
      status: e.status,
      enrolledAt: e.enrolledAt.toLocaleDateString(),
    }));
  }

  static async getAttendanceReport(params = {}) {
    const where = {};
    if (params.batchId) where.classSession = { batchId: params.batchId };
    if (params.startDate && params.endDate) {
      where.markedAt = {
        gte: new Date(params.startDate),
        lte: new Date(params.endDate),
      };
    }

    const attendances = await prisma.attendance.findMany({
      where,
      orderBy: { markedAt: 'desc' },
      include: {
        student: true,
        classSession: { include: { batch: { include: { course: true } } } },
      },
    });

    return attendances.map((a) => ({
      studentId: a.student.studentId,
      studentName: a.student.fullName,
      course: a.classSession.batch.course.title,
      batch: a.classSession.batch.name,
      sessionTitle: a.classSession.title,
      status: a.status,
      markedVia: a.markedVia,
      markedAt: a.markedAt.toLocaleString(),
      remarks: a.remarks || '-',
    }));
  }

  static async getRevenueReport(params = {}) {
    const where = {};
    if (params.startDate && params.endDate) {
      where.paidAt = {
        gte: new Date(params.startDate),
        lte: new Date(params.endDate),
      };
    }

    const payments = await prisma.payment.findMany({
      where,
      orderBy: { paidAt: 'desc' },
      include: {
        student: true,
        course: true,
      },
    });

    return payments.map((p) => ({
      receiptNumber: p.receiptNumber,
      studentId: p.student.studentId,
      studentName: p.student.fullName,
      purpose: p.course?.title || 'General Academy Fee',
      amount: Number(p.amount),
      discount: Number(p.discount),
      netAmount: Number(p.netAmount),
      method: p.paymentMethod,
      status: p.status,
      transactionRef: p.transactionRef || '-',
      paidAt: p.paidAt.toLocaleDateString(),
    }));
  }

  static async exportExcel(type, params, res) {
    if (type === 'enrollment') {
      const data = await ReportService.getEnrollmentReport(params);
      const columns = [
        { header: 'Enrollment No', key: 'enrollmentNumber', width: 18 },
        { header: 'Student ID', key: 'studentId', width: 15 },
        { header: 'Student Name', key: 'studentName', width: 22 },
        { header: 'Email', key: 'studentEmail', width: 25 },
        { header: 'Course', key: 'courseTitle', width: 25 },
        { header: 'Batch', key: 'batchName', width: 20 },
        { header: 'Status', key: 'status', width: 14 },
        { header: 'Enrolled Date', key: 'enrolledAt', width: 16 },
      ];
      return await exportToExcel({ title: 'Student-Enrollment-Report', sheetName: 'Enrollments', columns, data, res });
    }

    if (type === 'revenue') {
      const data = await ReportService.getRevenueReport(params);
      const columns = [
        { header: 'Receipt No', key: 'receiptNumber', width: 18 },
        { header: 'Student ID', key: 'studentId', width: 15 },
        { header: 'Student Name', key: 'studentName', width: 22 },
        { header: 'Purpose', key: 'purpose', width: 24 },
        { header: 'Subtotal ($)', key: 'amount', width: 14 },
        { header: 'Discount ($)', key: 'discount', width: 14 },
        { header: 'Net Paid ($)', key: 'netAmount', width: 15 },
        { header: 'Method', key: 'method', width: 14 },
        { header: 'Status', key: 'status', width: 14 },
        { header: 'Date', key: 'paidAt', width: 16 },
      ];
      return await exportToExcel({ title: 'Financial-Revenue-Report', sheetName: 'Revenue', columns, data, res });
    }

    if (type === 'attendance') {
      const data = await ReportService.getAttendanceReport(params);
      const columns = [
        { header: 'Student ID', key: 'studentId', width: 15 },
        { header: 'Student Name', key: 'studentName', width: 22 },
        { header: 'Course', key: 'course', width: 24 },
        { header: 'Batch', key: 'batch', width: 20 },
        { header: 'Session', key: 'sessionTitle', width: 25 },
        { header: 'Status', key: 'status', width: 14 },
        { header: 'Method', key: 'markedVia', width: 14 },
        { header: 'Timestamp', key: 'markedAt', width: 20 },
        { header: 'Remarks', key: 'remarks', width: 20 },
      ];
      return await exportToExcel({ title: 'Attendance-Summary-Report', sheetName: 'Attendance', columns, data, res });
    }

    throw new Error('Invalid report export type specified.');
  }
}
