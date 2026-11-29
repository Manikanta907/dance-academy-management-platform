import { Router } from 'express';
import { EventController } from '../controllers/event.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';
import { validateRequest } from '../middleware/validate.js';
import { eventSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', EventController.getAll);
router.get('/:id', EventController.getById);

router.post('/', authenticate, authorizeRoles('ADMIN'), validateRequest(eventSchema), EventController.create);
router.post('/:id/register', authenticate, EventController.registerStudent);

export default router;
