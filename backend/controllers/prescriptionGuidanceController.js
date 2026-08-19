import asyncHandler from 'express-async-handler';
import prisma from '../config/prisma.js';
import { prescriptionGuidance } from '../services/geminiService.js';

// @desc    Analyze Prescription Text
// @route   POST /api/prescriptions/guidance
// @access  Private
const providePrescriptionGuidance = asyncHandler(async (req, res) => {
  const { prescription_text, condition, symptoms } = req.body;

  if (!condition && !prescription_text) {
    res.status(400);
    throw new Error('Either prescription text or condition is required');
  }

  try {
    const text = prescription_text || condition;
    const guidance = await prescriptionGuidance({ condition: text, symptoms: symptoms || '' });
    
    // Asynchronously store the guidance result in DB
    if (req.user) {
      prisma.prescriptionGuidance.create({
        data: {
          user_id: Number(req.user._id),
          predicted_condition: text,
          guidance: JSON.stringify(guidance)
        }
      }).catch(err => console.error("Error saving prescription guidance:", err));
    }

    res.json(guidance);
  } catch (error) {
    console.error('[PrescriptionGuidanceController] Error:', error.message);
    res.status(500);
    throw new Error(error.message || 'Failed to provide prescription guidance. Please try again.');
  }
});

// @desc    Get user's prescription guidance history
// @route   GET /api/prescriptions/guidance/history
// @access  Private
const getPrescriptionGuidanceHistory = asyncHandler(async (req, res) => {
  const history = await prisma.prescriptionGuidance.findMany({
    where: { user_id: Number(req.user._id) },
    orderBy: { created_at: 'desc' }
  });

  const formatted = history.map(item => ({
    ...item,
    id: Number(item.id),
    user_id: Number(item.user_id)
  }));

  res.json({ history: formatted });
});

export { providePrescriptionGuidance, getPrescriptionGuidanceHistory };
