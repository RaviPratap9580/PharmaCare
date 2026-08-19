import express from 'express';
import {
  loginUser,
  registerUser,
  logoutUser,
  getMe
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

// If you want validation schemas, you can add them back. Since the refactor, basic validation is in the controller.
// import validate from '../middleware/validate.js';
// import { loginSchema, registerSchema } from '../validators/schemas.js';

const router = express.Router();

router.post('/register', registerUser); // add validate(registerSchema) if needed
router.post('/login', loginUser);       // add validate(loginSchema) if needed
router.post('/logout', logoutUser);
router.get('/me', protect, getMe);

export default router;
