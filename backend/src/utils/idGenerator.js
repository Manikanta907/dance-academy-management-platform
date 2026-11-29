import { prisma } from '../config/db.js';

export async function generateStudentId() {
  const currentYear = new Date().getFullYear();
  const count = await prisma.student.count();
  const nextNum = (count + 1).toString().padStart(4, '0');
  return `STU-${currentYear}-${nextNum}`;
}

export async function generateInstructorId() {
  const currentYear = new Date().getFullYear();
  const count = await prisma.instructor.count();
  const nextNum = (count + 1).toString().padStart(3, '0');
  return `INS-${currentYear}-${nextNum}`;
}

export async function generateEnrollmentNumber() {
  const currentYear = new Date().getFullYear();
  const count = await prisma.enrollment.count();
  const nextNum = (count + 1).toString().padStart(4, '0');
  return `ENR-${currentYear}-${nextNum}`;
}

export async function generateReceiptNumber() {
  const currentYear = new Date().getFullYear();
  const count = await prisma.payment.count();
  const nextNum = (count + 1).toString().padStart(5, '0');
  return `REC-${currentYear}-${nextNum}`;
}

export async function generateCertificateNumber(courseCode = 'CRS') {
  const currentYear = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `CERT-${currentYear}-${courseCode.slice(0, 4).toUpperCase()}-${randomSuffix}`;
}
