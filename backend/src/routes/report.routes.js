import { Router } from 'express';
import { ReportController } from '../controllers/report.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';

const router = Router();

router.use(authenticate, authorizeRoles('ADMIN'));

router.get('/enrollments', ReportController.getEnrollmentReport);
router.get('/attendance', ReportController.getAttendanceReport);
router.get('/revenue', ReportController.getRevenueReport);
router.get('/export/:type', ReportController.exportExcel);

export default router;
