import express from 'express';
import { 
  verifyEmail, 
  forgotPassword, 
  resetPassword,
  resendVerificationEmail
} from '../controllers/emailController.js';
import { validateEmailPayload, validateResetPasswordPayload } from '../middlewares/emailValidation.js';

const router = express.Router();

router.post('/verify', verifyEmail);
router.post('/forgot-password', validateEmailPayload, forgotPassword);
router.post('/reset-password', validateResetPasswordPayload, resetPassword);
router.post('/resend-verification', validateEmailPayload, resendVerificationEmail);

export default router;
