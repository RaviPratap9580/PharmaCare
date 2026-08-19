import asyncHandler from 'express-async-handler';
import prisma from '../config/prisma.js';
import { analyzeSymptoms } from '../services/geminiService.js';

// @desc    Analyze Symptoms
// @route   POST /api/symptoms/analyze
// @access  Public (optional auth for storing history)
const analyzeUserSymptoms = asyncHandler(async (req, res) => {
  const { symptoms, duration, severity, age, gender } = req.body;

  if (!symptoms) {
    res.status(400);
    throw new Error('Symptoms are required');
  }

  try {
    const analysis = await analyzeSymptoms({ 
      symptoms, 
      duration: duration || 'Not specified',
      severity: severity || 'Moderate',
      age: age || 'Not specified',
      gender: gender || 'Not specified'
    });
    
    // Asynchronously store the analysis result in DB
    if (req.user) {
      prisma.symptomAnalysis.create({
        data: {
          user_id: Number(req.user._id),
          symptoms: JSON.stringify(symptoms),
          ai_response: JSON.stringify(analysis),
          severity_level: severity || 'Moderate'
        }
      }).catch(err => console.error("Error saving symptom analysis:", err));
    }

    res.json(analysis);
  } catch (error) {
    console.error('[SymptomController] Analysis Error:', error.message);
    res.status(500);
    throw new Error(error.message || 'Failed to analyze symptoms. Please try again.');
  }
});

// @desc    Get user's symptom analysis history
// @route   GET /api/symptoms/history
// @access  Private
const getSymptomHistory = asyncHandler(async (req, res) => {
  const history = await prisma.symptomAnalysis.findMany({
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

export { analyzeUserSymptoms, getSymptomHistory };
