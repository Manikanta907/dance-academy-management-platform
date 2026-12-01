import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Please provide a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters long'),
    fullName: z.string().min(2, 'Full name is required'),
    role: z.enum(['STUDENT', 'INSTRUCTOR', 'ADMIN']).optional().default('STUDENT'),
    phone: z.string().min(7, 'Valid contact number is required'),
    specialization: z.string().optional(),
    experienceYears: z.number().int().nonnegative().optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters long'),
  }),
});

export const studentSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Valid email address is required'),
    phone: z.string().min(7, 'Phone number is required'),
    dateOfBirth: z.string().optional(),
    gender: z.string().optional(),
    address: z.string().optional(),
    emergencyContact: z.string().optional(),
    profileImage: z.string().optional(),
    accountStatus: z.string().optional().default('ACTIVE'),
  }),
});

export const instructorSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Valid email is required'),
    phone: z.string().min(7, 'Phone number is required'),
    specialization: z.string().min(2, 'Specialization is required'),
    experienceYears: z.number().int().min(0).default(1),
    bio: z.string().optional(),
    profileImage: z.string().optional(),
    accountStatus: z.string().optional().default('ACTIVE'),
  }),
});

export const courseSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Course title is required'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    categoryId: z.string().uuid('Valid Category ID is required'),
    instructorId: z.string().uuid().optional().nullable(),
    difficultyLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL_LEVELS']).default('BEGINNER'),
    durationWeeks: z.number().int().min(1).default(8),
    fee: z.number().positive('Course fee must be greater than zero'),
    capacity: z.number().int().min(1).default(25),
    thumbnail: z.string().optional(),
    status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).default('ACTIVE'),
  }),
});

export const batchSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'Batch name is required'),
    courseId: z.string().uuid('Course ID is required'),
    instructorId: z.string().uuid('Instructor ID is required'),
    classroomId: z.string().uuid('Classroom ID is required'),
    startDate: z.string(),
    endDate: z.string(),
    maxCapacity: z.number().int().min(1).default(25),
    status: z.enum(['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED']).default('UPCOMING'),
  }),
});

export const sessionSchema = z.object({
  body: z.object({
    batchId: z.string().uuid('Batch ID is required'),
    instructorId: z.string().uuid('Instructor ID is required'),
    classroomId: z.string().uuid('Classroom ID is required'),
    title: z.string().min(3, 'Session title is required'),
    startTime: z.string(),
    endTime: z.string(),
    status: z.enum(['SCHEDULED', 'COMPLETED', 'CANCELLED']).default('SCHEDULED'),
  }),
});

export const enrollmentSchema = z.object({
  body: z.object({
    studentId: z.string().uuid('Student ID is required'),
    courseId: z.string().uuid('Course ID is required'),
    batchId: z.string().uuid('Batch ID is required'),
    status: z.enum(['PENDING', 'ACTIVE', 'COMPLETED', 'CANCELLED']).default('ACTIVE'),
  }),
});

export const attendanceMarkSchema = z.object({
  body: z.object({
    classSessionId: z.string().uuid('Class Session ID is required'),
    records: z.array(
      z.object({
        studentId: z.string().uuid('Student ID is required'),
        status: z.enum(['PRESENT', 'ABSENT', 'LATE']),
        remarks: z.string().optional(),
      })
    ),
  }),
});

export const qrAttendanceSchema = z.object({
  body: z.object({
    qrToken: z.string().min(5, 'QR Token is required'),
  }),
});

export const startRollCallSchema = z.object({
  body: z.object({
    batchId: z.string().uuid('Batch ID is required'),
    title: z.string().min(2).optional(),
  }),
});

export const paymentSchema = z.object({
  body: z.object({
    studentId: z.string().uuid('Student ID is required'),
    courseId: z.string().uuid().optional().nullable(),
    amount: z.number().positive('Amount must be positive'),
    discount: z.number().min(0).default(0),
    paymentMethod: z.enum(['CASH', 'UPI', 'CARD', 'BANK_TRANSFER']).default('UPI'),
    status: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']).default('PAID'),
    transactionRef: z.string().optional(),
    notes: z.string().optional(),
  }),
});

export const announcementSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Title is required'),
    content: z.string().min(10, 'Content is required'),
    targetRole: z.string().default('ALL'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  }),
});

export const eventSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Event title is required'),
    eventType: z.string().default('Workshop'),
    description: z.string().min(10, 'Description is required'),
    eventDate: z.string(),
    venue: z.string().min(3, 'Venue is required'),
    capacity: z.number().int().min(1).default(100),
    fee: z.number().min(0).default(0),
    image: z.string().optional(),
  }),
});
