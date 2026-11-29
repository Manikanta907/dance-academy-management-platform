import { Router } from 'express';
import { StudentController } from '../controllers/student.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';
import { validateRequest } from '../middleware/validate.js';
import { studentSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('ADMIN', 'INSTRUCTOR'), StudentController.getAll);
router.get('/:id', StudentController.getById);
router.post('/', authorizeRoles('ADMIN'), validateRequest(studentSchema), StudentController.create);
router.put('/:id', authorizeRoles('ADMIN', 'STUDENT'), StudentController.update);
router.delete('/:id', authorizeRoles('ADMIN'), StudentController.delete);

export default router;
