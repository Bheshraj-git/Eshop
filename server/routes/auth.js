import { Router } from 'express';
import { getCurrentUser, login, logout, register, requireAuth, updateCurrentUser } from '../controllers/auth.js';

const router = Router();

router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/logout', logout);
router.get('/me', requireAuth, getCurrentUser);
router.patch('/me', requireAuth, updateCurrentUser);

export default router;
