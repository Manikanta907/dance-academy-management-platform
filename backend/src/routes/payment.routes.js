import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';
import { validateRequest } from '../middleware/validate.js';
import { paymentSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', PaymentController.getAll);
router.get('/:id', PaymentController.getById);
router.post('/', authorizeRoles('ADMIN', 'STUDENT'), validateRequest(paymentSchema), PaymentController.create);
router.patch('/:id/status', authorizeRoles('ADMIN', 'STUDENT'), PaymentController.updateStatus);
router.get('/:id/receipt', PaymentController.downloadReceipt);

export default router;
