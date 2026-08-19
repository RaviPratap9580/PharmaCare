import express from 'express';
import { analyzeBMI, getBMIHistory, deleteBMIRecord } from '../controllers/bmiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/analyze', protect, analyzeBMI);
router.get('/history', protect, getBMIHistory);
router.delete('/history/:id', protect, deleteBMIRecord);

export default router;
