import { Router } from 'express';
import { CourseController } from '../controllers/course.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';
import { validateRequest } from '../middleware/validate.js';
import { courseSchema } from '../validators/schemas.js';

const router = Router();

// Publicly allow browsing courses
router.get('/', CourseController.getAll);
router.get('/categories', CourseController.getCategories);
router.get('/:id', CourseController.getById);

router.post('/', authenticate, authorizeRoles('ADMIN'), validateRequest(courseSchema), CourseController.create);
router.put('/:id', authenticate, authorizeRoles('ADMIN'), CourseController.update);
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), CourseController.delete);

export default router;
