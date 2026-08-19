import asyncHandler from 'express-async-handler';
import { diseasePredictor, estimateRecovery, prescriptionGuidance, recommendMedicines } from '../services/geminiService.js';
import prisma from '../config/prisma.js';

const EMERGENCY_KEYWORDS = [
  'chest pain', 'stroke', 'breathing difficulty', 'unconscious', 'heart attack', 'severe bleeding'
];

const checkForEmergency = (text) => {
  if (!text) return false;
  const lowerText = text.toLowerCase();
  return EMERGENCY_KEYWORDS.some(keyword => lowerText.includes(keyword));
};

export const debugGemini = asyncHandler(async (req, res) => {
  res.status(200).json({ geminiConfigured: !!process.env.GEMINI_API_KEY });
});

export const diseaseAnalysis = asyncHandler(async (req, res) => {
  const { age, gender, symptoms } = req.body;

  if (!age || !gender || !symptoms) {
    res.status(400);
    throw new Error('Age, gender, and symptoms are required.');
  }

  if (checkForEmergency(symptoms)) {
    return res.status(200).json({
      emergency: true,
      message: "Seek emergency medical attention immediately."
    });
  }

  const analysis = await diseasePredictor({ age, gender, symptoms });
  
  // Check AI response for emergency just in case
  if (checkForEmergency(JSON.stringify(analysis))) {
    return res.status(200).json({
      emergency: true,
      message: "Seek emergency medical attention immediately."
    });
  }

  res.status(200).json(analysis);
});

export const recoveryEstimation = asyncHandler(async (req, res) => {
  const { age, gender, disease, symptomsDuration } = req.body;
  const userId = req.user ? Number(req.user._id || req.user.id) : null;

  if (!age || !gender || !disease || !symptomsDuration) {
    res.status(400);
    throw new Error('Age, gender, disease, and symptomsDuration are required.');
  }

  const analysis = await estimateRecovery({ age, condition: disease, severity: symptomsDuration });
  
  if (userId) {
    await prisma.recoveryEstimate.create({
      data: {
        user_id: userId,
        condition: disease,
        estimate_json: analysis,
      }
    });
  }
  
  res.status(200).json(analysis);
});

export const prescriptionGuidanceAI = asyncHandler(async (req, res) => {
  const { condition, predictedDisease, symptoms } = req.body;
  
  const queryCondition = condition || predictedDisease;

  if (!queryCondition) {
    res.status(400);
    throw new Error('Condition or predictedDisease is required.');
  }

  const guidance = await prescriptionGuidance({ condition: queryCondition, symptoms: symptoms || '' });
  res.status(200).json({ success: true, ...guidance });
});

export const getMedicineRecommendations = asyncHandler(async (req, res) => {
  const { disease } = req.query;
  
  if (!disease) {
    res.status(400);
    throw new Error('Disease query parameter is required');
  }

  try {
    const recommendations = await recommendMedicines(disease);
    res.status(200).json(recommendations);
  } catch (error) {
    console.error('OpenAI Medicine Recommendation Error:', error);
    res.status(500);
    throw new Error('Failed to generate medicine recommendations. Please try again.');
  }
});
