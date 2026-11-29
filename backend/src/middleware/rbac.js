import { sendError } from '../utils/response.js';

export function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'User identity not found. Access forbidden.', 401);
    }

    if (!roles.includes(req.user.role)) {
      return sendError(res, `Forbidden: Role "${req.user.role}" does not have permission to access this resource.`, 403);
    }

    return next();
  };
}
