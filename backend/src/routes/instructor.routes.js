import { Router } from 'express';
import { InstructorController } from '../controllers/instructor.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';
import { validateRequest } from '../middleware/validate.js';
import { instructorSchema } from '../validators/schemas.js';

const router = Router();

// Publicly allow getting instructors for website display, or protected for full data
router.get('/', InstructorController.getAll);
router.get('/:id', InstructorController.getById);

router.post('/', authenticate, authorizeRoles('ADMIN'), validateRequest(instructorSchema), InstructorController.create);
router.put('/:id', authenticate, authorizeRoles('ADMIN', 'INSTRUCTOR'), InstructorController.update);
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), InstructorController.delete);

export default router;
