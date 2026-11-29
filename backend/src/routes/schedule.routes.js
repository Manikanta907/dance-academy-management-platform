import { Router } from 'express';
import { ScheduleController } from '../controllers/schedule.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';
import { validateRequest } from '../middleware/validate.js';
import { sessionSchema } from '../validators/schemas.js';

const router = Router();

// Public/student view for schedule
router.get('/', ScheduleController.getAll);
router.get('/:id', ScheduleController.getById);

router.post('/', authenticate, authorizeRoles('ADMIN', 'INSTRUCTOR'), validateRequest(sessionSchema), ScheduleController.create);
router.put('/:id', authenticate, authorizeRoles('ADMIN', 'INSTRUCTOR'), ScheduleController.update);
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), ScheduleController.delete);
router.get('/:id/qr', authenticate, authorizeRoles('ADMIN', 'INSTRUCTOR'), ScheduleController.getSessionQr);

export default router;
