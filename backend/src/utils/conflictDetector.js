import { prisma } from '../config/db.js';

export async function detectScheduleConflicts({ batchId, instructorId, classroomId, startTime, endTime, excludeSessionId }) {
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (start >= end) {
    return {
      hasConflict: true,
      reason: 'Session start time must be strictly before end time.',
    };
  }

  const overlapFilter = {
    startTime: { lt: end },
    endTime: { gt: start },
    status: { not: 'CANCELLED' },
    ...(excludeSessionId ? { id: { not: excludeSessionId } } : {}),
  };

  // 1. Check classroom conflict
  const classroomConflict = await prisma.classSession.findFirst({
    where: {
      classroomId,
      ...overlapFilter,
    },
    include: {
      classroom: true,
    },
  });

  if (classroomConflict) {
    return {
      hasConflict: true,
      reason: `Classroom "${classroomConflict.classroom.name}" is already booked during this time window.`,
      conflictingSessionId: classroomConflict.id,
    };
  }

  // 2. Check instructor conflict
  const instructorConflict = await prisma.classSession.findFirst({
    where: {
      instructorId,
      ...overlapFilter,
    },
    include: {
      instructor: true,
    },
  });

  if (instructorConflict) {
    return {
      hasConflict: true,
      reason: `Instructor "${instructorConflict.instructor.fullName}" is already assigned to another session during this time.`,
      conflictingSessionId: instructorConflict.id,
    };
  }

  // 3. Check batch conflict
  const batchConflict = await prisma.classSession.findFirst({
    where: {
      batchId,
      ...overlapFilter,
    },
    include: {
      batch: true,
    },
  });

  if (batchConflict) {
    return {
      hasConflict: true,
      reason: `Batch "${batchConflict.batch.name}" already has another session scheduled during this time.`,
      conflictingSessionId: batchConflict.id,
    };
  }

  return { hasConflict: false };
}
