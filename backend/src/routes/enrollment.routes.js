import { Router } from 'express';
import { EnrollmentController } from '../controllers/enrollment.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';
import { validateRequest } from '../middleware/validate.js';
import { enrollmentSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', EnrollmentController.getAll);
router.post('/', validateRequest(enrollmentSchema), EnrollmentController.enroll);
router.patch('/:id/status', authorizeRoles('ADMIN'), EnrollmentController.updateStatus);
router.post('/:id/cancel', EnrollmentController.cancel);

export default router;
