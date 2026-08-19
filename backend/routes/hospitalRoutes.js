import express from 'express';
import { getNearbyHospitals, saveHospital, getSavedHospitals } from '../controllers/hospitalController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/nearby').get(protect, getNearbyHospitals);
router.route('/save').post(protect, saveHospital);
router.route('/saved').get(protect, getSavedHospitals);

export default router;
