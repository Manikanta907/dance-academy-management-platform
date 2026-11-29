import { Router } from 'express';
import { AchievementController } from '../controllers/achievement.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/rbac.js';

const router = Router();

router.use(authenticate);

router.get('/my-achievements', AchievementController.getStudentAchievements);
router.get('/student/:studentId', AchievementController.getStudentAchievements);
router.post('/award', authorizeRoles('ADMIN', 'INSTRUCTOR'), AchievementController.awardAchievement);

router.get('/certificates', AchievementController.getCertificates);
router.get('/certificates/:id/download', AchievementController.downloadCertificate);
router.post('/certificates/issue', authorizeRoles('ADMIN', 'INSTRUCTOR'), AchievementController.issueCertificate);

router.get('/evaluations', AchievementController.getEvaluations);
router.post('/evaluations', authorizeRoles('ADMIN', 'INSTRUCTOR'), AchievementController.submitEvaluation);

router.get('/leaderboard', AchievementController.getLeaderboard);

export default router;
