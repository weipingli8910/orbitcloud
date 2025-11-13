import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validateLogin } from '../middleware/validation';

const router = Router();

router.post('/login', validateLogin, authController.login);
router.post('/logout', authController.logout);
router.get('/me', authController.getMe);

export { router as authRoutes };

