import { Router } from 'express';
import { accountController } from '../controllers/account.controller';
import { authenticateToken } from '../middleware/auth';
import { validateProvisionRequest } from '../middleware/validation';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', accountController.listAccounts);
router.get('/:id', accountController.getAccount);
router.post('/provision', validateProvisionRequest, accountController.provisionAccount);
router.delete('/:id', accountController.deleteAccount);
router.patch('/:id', accountController.updateAccount);

export { router as accountRoutes };

