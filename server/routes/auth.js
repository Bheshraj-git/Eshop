import { Router } from 'express';
import {
  forgotPassword,
  getCurrentUser,
  login,
  logout,
  register,
  requireAuth,
  resendVerificationCode,
  resetPassword,
  updateCurrentUser,
  verifyEmail,
} from '../controllers/auth.js';

const router = Router();

router.post('/auth/register', register);
router.post('/auth/verify-email', verifyEmail);
router.post('/auth/resend-code', resendVerificationCode);
router.post('/auth/forgot-password', forgotPassword);
router.post('/auth/reset-password', resetPassword);
router.post('/auth/login', login);
router.post('/auth/logout', logout);
router.get('/me', requireAuth, getCurrentUser);
router.patch('/me', requireAuth, updateCurrentUser);

export default router;
