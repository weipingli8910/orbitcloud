import { Router } from 'express';
import { securityController } from '../controllers/security.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.get('/findings', securityController.getFindings);
router.get('/compliance', securityController.getCompliance);

export { router as securityRoutes };

