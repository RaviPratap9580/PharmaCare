import express from 'express';
import { getUserProfile, updateUserProfile, updateUserPassword, downloadUserData, uploadProfilePicture } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

router.put('/password', protect, updateUserPassword);
router.post('/profile-picture', protect, upload.single('image'), uploadProfilePicture);
router.get('/download-data', protect, downloadUserData);

export default router;
