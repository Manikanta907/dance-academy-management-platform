import { Prisma } from '@prisma/client';
import { sendError } from '../utils/response.js';

export function errorHandler(err, req, res, next) {
  console.error('⚠️ Unhandled Exception:', err);

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = err.meta?.target || [];
      return sendError(res, `A record with this ${Array.isArray(target) ? target.join(', ') : target} already exists.`, 409);
    }
    if (err.code === 'P2025') {
      return sendError(res, 'The requested entity was not found in the database.', 404);
    }
    if (err.code === 'P2003') {
      return sendError(res, 'Foreign key constraint violated.', 400);
    }
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'An unexpected internal server error occurred.';
  return sendError(res, message, statusCode);
}
