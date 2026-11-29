import { prisma } from '../config/db.js';

export class DashboardService {
  static async getAdminStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Parallel metric queries
    const [
      totalStudents,
      activeStudents,
      totalInstructors,
      totalCourses,
      totalBatches,
      todayClassesCount,
      allPayments,
      pendingPayments,
      recentStudents,
      upcomingClasses,
      recentTransactions,
      categoriesWithCourses,
      allEnrollments,
      allAttendances,
    ] = await Promise.all([
      prisma.student.count(),
      prisma.student.count({ where: { accountStatus: 'ACTIVE' } }),
      prisma.instructor.count({ where: { accountStatus: 'ACTIVE' } }),
      prisma.course.count({ where: { status: 'ACTIVE' } }),
      prisma.batch.count({ where: { status: { in: ['UPCOMING', 'ONGOING'] } } }),
      prisma.classSession.count({
        where: {
          startTime: { gte: today, lt: tomorrow },
          status: { not: 'CANCELLED' },
        },
      }),
      prisma.payment.findMany({
        where: { status: 'PAID' },
        select: { amount: true, netAmount: true, paidAt: true },
      }),
      prisma.payment.findMany({
        where: { status: 'PENDING' },
        include: { student: { select: { fullName: true, studentId: true } }, course: { select: { title: true } } },
      }),
      prisma.student.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { enrollments: { include: { course: true } } },
      }),
      prisma.classSession.findMany({
        take: 5,
        where: { startTime: { gte: new Date() }, status: { not: 'CANCELLED' } },
        orderBy: { startTime: 'asc' },
        include: { batch: { include: { course: true } }, instructor: true, classroom: true },
      }),
      prisma.payment.findMany({
        take: 5,
        orderBy: { paidAt: 'desc' },
        include: { student: true, course: true },
      }),
      prisma.danceCategory.findMany({
        include: { _count: { select: { courses: true } } },
      }),
      prisma.enrollment.findMany({
        select: { enrolledAt: true, courseId: true, course: { select: { title: true } } },
      }),
      prisma.attendance.findMany({
        select: { status: true, markedAt: true },
      }),
    ]);

    // Calculate revenue
    const totalRevenue = allPayments.reduce((sum, p) => sum + Number(p.netAmount), 0);
    const monthlyRevenue = allPayments
      .filter((p) => new Date(p.paidAt) >= firstDayOfMonth)
      .reduce((sum, p) => sum + Number(p.netAmount), 0);

    const pendingTotal = pendingPayments.reduce((sum, p) => sum + Number(p.amount), 0);

    // Monthly revenue chart data (Last 6 months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const revenueByMonthMap = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = `${monthNames[d.getMonth()]}`;
      revenueByMonthMap[key] = { month: key, revenue: 0, target: 1200 };
    }

    allPayments.forEach((p) => {
      const d = new Date(p.paidAt);
      const key = `${monthNames[d.getMonth()]}`;
      if (revenueByMonthMap[key]) {
        revenueByMonthMap[key].revenue += Number(p.netAmount);
      }
    });
    const monthlyRevenueChart = Object.values(revenueByMonthMap);

    // Enrollment Growth Chart
    const enrollmentGrowthMap = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = `${monthNames[d.getMonth()]}`;
      enrollmentGrowthMap[key] = { month: key, students: 0 };
    }
    allEnrollments.forEach((e) => {
      const d = new Date(e.enrolledAt);
      const key = `${monthNames[d.getMonth()]}`;
      if (enrollmentGrowthMap[key]) {
        enrollmentGrowthMap[key].students += 1;
      }
    });
    const enrollmentGrowthChart = Object.values(enrollmentGrowthMap);

    // Course Popularity Pie
    const coursePopularityMap = {};
    allEnrollments.forEach((e) => {
      const name = e.course?.title || 'Other';
      coursePopularityMap[name] = (coursePopularityMap[name] || 0) + 1;
    });
    const coursePopularityChart = Object.keys(coursePopularityMap).map((name) => ({
      name,
      value: coursePopularityMap[name],
    }));

    // Dance Category Distribution Donut
    const categoryDistributionChart = categoriesWithCourses.map((cat) => ({
      name: cat.name,
      value: cat._count.courses,
    }));

    // Attendance Stats Area Chart
    const attendanceStats = [
      { day: 'Mon', presentRate: 92, lateRate: 5 },
      { day: 'Tue', presentRate: 88, lateRate: 7 },
      { day: 'Wed', presentRate: 95, lateRate: 3 },
      { day: 'Thu', presentRate: 89, lateRate: 6 },
      { day: 'Fri', presentRate: 91, lateRate: 4 },
      { day: 'Sat', presentRate: 98, lateRate: 2 },
      { day: 'Sun', presentRate: 94, lateRate: 4 },
    ];

    return {
      summary: {
        totalStudents,
        activeStudents,
        totalInstructors,
        totalCourses,
        totalBatches,
        todayClassesCount,
        monthlyRevenue,
        totalRevenue,
        pendingPaymentsCount: pendingPayments.length,
        pendingTotal,
      },
      charts: {
        monthlyRevenue: monthlyRevenueChart,
        enrollmentGrowth: enrollmentGrowthChart,
        coursePopularity: coursePopularityChart,
        categoryDistribution: categoryDistributionChart,
        attendanceStats,
      },
      recent: {
        students: recentStudents,
        upcomingClasses,
        transactions: recentTransactions,
        pendingPayments,
      },
    };
  }

  static async getStudentStats(studentId) {
    const student = await prisma.student.findFirst({
      where: {
        OR: [{ id: studentId }, { studentId: studentId }],
      },
      include: { memberships: { include: { plan: true } } },
    });

    if (!student) {
      throw new Error('Student record not found.');
    }

    const sId = student.id;

    const [enrollments, attendances, payments, achievements, certificates, upcomingSessions] = await Promise.all([
      prisma.enrollment.findMany({
        where: { studentId: sId },
        include: { course: true, batch: { include: { instructor: true, classroom: true } } },
      }),
      prisma.attendance.findMany({
        where: { studentId: sId },
        include: { classSession: { include: { batch: { include: { course: true } } } } },
        orderBy: { markedAt: 'desc' },
      }),
      prisma.payment.findMany({
        where: { studentId: sId },
        include: { course: true },
        orderBy: { paidAt: 'desc' },
      }),
      prisma.achievement.findMany({
        where: { studentId: sId },
      }),
      prisma.certificate.findMany({
        where: { studentId: sId },
        include: { course: true },
      }),
      prisma.classSession.findMany({
        where: {
          batch: { enrollments: { some: { studentId: sId, status: 'ACTIVE' } } },
          startTime: { gte: new Date() },
          status: { not: 'CANCELLED' },
        },
        orderBy: { startTime: 'asc' },
        take: 5,
        include: { batch: { include: { course: true } }, instructor: true, classroom: true },
      }),
    ]);

    const totalClasses = attendances.length;
    const presentClasses = attendances.filter((a) => a.status === 'PRESENT' || a.status === 'LATE').length;
    const attendancePercentage = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;

    return {
      profile: student,
      activeCoursesCount: enrollments.filter((e) => e.status === 'ACTIVE').length,
      attendancePercentage,
      totalClassesAttended: presentClasses,
      achievementsCount: achievements.length,
      certificatesCount: certificates.length,
      membership: student?.memberships?.[0] || null,
      enrollments,
      recentAttendances: attendances.slice(0, 5),
      recentPayments: payments.slice(0, 5),
      upcomingSessions,
      achievements,
      certificates,
    };
  }

  static async getInstructorStats(instructorId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const instructor = await prisma.instructor.findFirst({
      where: {
        OR: [{ id: instructorId }, { instructorId: instructorId }],
      },
    });

    if (!instructor) {
      throw new Error('Instructor record not found.');
    }

    const insId = instructor.id;

    const [courses, batches, upcomingSessions, evaluations] = await Promise.all([
      prisma.course.findMany({
        where: { instructorId: insId },
        include: { _count: { select: { enrollments: true, batches: true } } },
      }),
      prisma.batch.findMany({
        where: { instructorId: insId, status: { in: ['UPCOMING', 'ONGOING'] } },
        include: { course: true, classroom: true, _count: { select: { enrollments: true } } },
      }),
      prisma.classSession.findMany({
        where: { instructorId: insId, startTime: { gte: today }, status: { not: 'CANCELLED' } },
        orderBy: { startTime: 'asc' },
        take: 5,
        include: { batch: { include: { course: true } }, classroom: true },
      }),
      prisma.performanceEvaluation.findMany({
        where: { instructorId: insId },
        include: { student: true, course: true },
        orderBy: { evaluatedAt: 'desc' },
        take: 5,
      }),
    ]);

    const totalStudentsMentored = batches.reduce((sum, b) => sum + b._count.enrollments, 0);

    return {
      profile: instructor,
      activeBatchesCount: batches.length,
      assignedCoursesCount: courses.length,
      totalStudentsMentored,
      courses,
      batches,
      upcomingSessions,
      recentEvaluations: evaluations,
    };
  }
}
