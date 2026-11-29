import { Router } from 'express';
import { ResourceController } from '../controllers/resource.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';

const router = Router();

router.use(authenticate);

router.get('/', ResourceController.getAll);
router.post('/', authorizeRoles('ADMIN', 'INSTRUCTOR'), ResourceController.create);
router.delete('/:id', authorizeRoles('ADMIN', 'INSTRUCTOR'), ResourceController.delete);

export default router;
