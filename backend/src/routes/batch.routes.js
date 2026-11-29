import { Router } from 'express';
import { BatchController } from '../controllers/batch.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';
import { validateRequest } from '../middleware/validate.js';
import { batchSchema } from '../validators/schemas.js';

const router = Router();

router.get('/classrooms', authenticate, BatchController.getClassrooms);
router.get('/', BatchController.getAll);
router.get('/:id', BatchController.getById);

router.post('/', authenticate, authorizeRoles('ADMIN'), validateRequest(batchSchema), BatchController.create);
router.put('/:id', authenticate, authorizeRoles('ADMIN', 'INSTRUCTOR'), BatchController.update);
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), BatchController.delete);

export default router;
