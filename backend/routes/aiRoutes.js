import express from 'express';
import multer from 'multer';
import {
  debugGemini,
  diseaseAnalysis,
  recoveryEstimation,
  prescriptionGuidanceAI,
  getMedicineRecommendations
} from '../controllers/aiController.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

router.get('/debug/gemini', debugGemini);
router.post('/disease-analysis', diseaseAnalysis);
router.post('/recovery-estimation', recoveryEstimation);
router.post('/prescription-guidance', prescriptionGuidanceAI);
router.get('/medicines/recommend', getMedicineRecommendations);

export default router;
