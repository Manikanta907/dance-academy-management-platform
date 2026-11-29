import { Router } from 'express';
import { AnnouncementController } from '../controllers/announcement.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';
import { validateRequest } from '../middleware/validate.js';
import { announcementSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', authenticate, AnnouncementController.getAll);
router.post('/', authenticate, authorizeRoles('ADMIN'), validateRequest(announcementSchema), AnnouncementController.create);
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), AnnouncementController.delete);

export default router;
