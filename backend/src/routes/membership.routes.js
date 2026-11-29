import { Router } from 'express';
import { MembershipController } from '../controllers/membership.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';

const router = Router();

router.get('/plans', MembershipController.getPlans);
router.post('/plans', authenticate, authorizeRoles('ADMIN'), MembershipController.createPlan);
router.post('/assign', authenticate, authorizeRoles('ADMIN', 'STUDENT'), MembershipController.assign);
router.get('/my-memberships', authenticate, MembershipController.getStudentMemberships);

export default router;
