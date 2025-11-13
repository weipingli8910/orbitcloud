import { Router } from 'express';
import { policyController } from '../controllers/policy.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.get('/', policyController.listPolicies);
router.post('/', policyController.createPolicy);
router.get('/:id', policyController.getPolicy);
router.put('/:id', policyController.updatePolicy);
router.delete('/:id', policyController.deletePolicy);

export { router as policyRoutes };

