import { ZodError } from 'zod';
import { sendError } from '../utils/response.js';

export function validateRequest(schema) {
  return async (req, res, next) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors = error.errors.map((err) => ({
          field: err.path.join('.').replace(/^(body|query|params)\./, ''),
          message: err.message,
        }));
        return sendError(res, 'Validation failed for one or more fields.', 422, formattedErrors);
      }
      return sendError(res, 'Invalid request data.', 400);
    }
  };
}
