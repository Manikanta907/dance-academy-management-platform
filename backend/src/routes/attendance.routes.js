import { Router } from 'express';
import { AttendanceController } from '../controllers/attendance.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';
import { validateRequest } from '../middleware/validate.js';
import { attendanceMarkSchema, qrAttendanceSchema, startRollCallSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/session/:sessionId', authorizeRoles('ADMIN', 'INSTRUCTOR'), AttendanceController.getBySession);
router.post('/roll-call/start', authorizeRoles('ADMIN', 'INSTRUCTOR'), validateRequest(startRollCallSchema), AttendanceController.startRollCall);
router.post('/mark', authorizeRoles('ADMIN', 'INSTRUCTOR'), validateRequest(attendanceMarkSchema), AttendanceController.markBatch);
router.post('/qr-checkin', authorizeRoles('STUDENT'), validateRequest(qrAttendanceSchema), AttendanceController.markViaQr);
router.get('/student/:studentId?', AttendanceController.getStudentAttendance);

export default router;
