import { Router } from 'express';
import { costController } from '../controllers/cost.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.get('/', costController.getCosts);
router.get('/summary', costController.getSummary);

export { router as costRoutes };

