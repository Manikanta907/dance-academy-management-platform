import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';

const router = Router();

router.use(authenticate);

router.get('/admin', authorizeRoles('ADMIN'), DashboardController.getAdminStats);
router.get('/student/:studentId?', authorizeRoles('STUDENT', 'ADMIN'), DashboardController.getStudentStats);
router.get('/instructor/:instructorId?', authorizeRoles('INSTRUCTOR', 'ADMIN'), DashboardController.getInstructorStats);

export default router;
