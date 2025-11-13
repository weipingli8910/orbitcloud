import { Router } from 'express';
import { activityController } from '../controllers/activity.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.get('/', activityController.getActivity);

export { router as activityRoutes };

