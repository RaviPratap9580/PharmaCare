import express from 'express';
import { analyzeUserSymptoms, getSymptomHistory } from '../controllers/symptomController.js';
import { protect, attachUserIfExists } from '../middleware/authMiddleware.js';

const router = express.Router();

// /analyze is optional authentication; users may submit symptoms anonymously,
// but authenticated users will have their analysis stored in history.
router.route('/analyze').post(attachUserIfExists, analyzeUserSymptoms);
router.route('/history').get(protect, getSymptomHistory);

export default router;
