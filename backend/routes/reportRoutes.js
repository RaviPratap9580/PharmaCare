import express from 'express';
import { analyzeReport, getReports, getReportById, deleteReport, retryReportAnalysis } from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../config/multer.config.js';

const router = express.Router();

router.route('/analyze').post(protect, upload.single('report'), analyzeReport);
router.route('/').get(protect, getReports);
router.route('/:id/retry').post(protect, retryReportAnalysis);
router.route('/:id')
  .get(protect, getReportById)
  .delete(protect, deleteReport);

export default router;
