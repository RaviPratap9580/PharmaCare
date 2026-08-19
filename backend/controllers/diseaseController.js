import asyncHandler from 'express-async-handler';
import { diseasePredictor } from '../services/geminiService.js';
import prisma from '../config/prisma.js';

export const predictDisease = asyncHandler(async (req, res) => {
  console.log('Disease prediction endpoint hit');
  const { age, gender, symptoms } = req.body;
  const userId = req.user ? Number(req.user._id || req.user.id) : null;
  
  console.log('[DiseaseController] /predict request body:', { age, gender, symptoms, userId });

  if (!age || !gender || !symptoms) {
    return res.status(400).json({ success: false, message: 'Age, gender, and symptoms are required.' });
  }

  try {
    let aiResult = await diseasePredictor({ age, gender, symptoms });
    console.log('[DiseaseController] Gemini result:', aiResult);

    const isFever = symptoms.toLowerCase().includes('fever');

    if (!aiResult.precautions?.length) {
      aiResult.precautions = isFever 
        ? [
            "Drink plenty of water.",
            "Take adequate rest.",
            "Monitor body temperature.",
            "Avoid dehydration.",
            "Seek care if fever persists."
          ]
        : [
            "Drink plenty of fluids.",
            "Get adequate rest.",
            "Monitor symptoms regularly.",
            "Avoid spreading infection.",
            "Seek medical care if symptoms worsen."
          ];
    }

    if (!aiResult.medicineSuggestions?.length) {
      if (isFever) {
        aiResult.medicineSuggestions = [
          {
            name: "Paracetamol (Acetaminophen)",
            purpose: "May help reduce fever",
            dosage: "500mg-1000mg every 6-8 hours as needed",
            precautions: "Do not exceed maximum daily dose. Avoid alcohol."
          },
          {
            name: "Ibuprofen",
            purpose: "May help reduce fever and discomfort",
            dosage: "200mg-400mg every 4-6 hours",
            precautions: "Take with food. Avoid if you have stomach ulcers."
          },
          {
            name: "Oral Rehydration Solutions",
            purpose: "Help maintain hydration",
            dosage: "As directed on package",
            precautions: "Drink slowly."
          }
        ];
      } else {
         aiResult.medicineSuggestions = [
           {
             name: "Consult Pharmacist",
             purpose: "General symptom relief",
             dosage: "As directed by pharmacist",
             precautions: "Consult pharmacist before use"
           }
         ];
      }
    }

    if (!aiResult.warningSigns?.length) {
      aiResult.warningSigns = [
        "Difficulty breathing",
        "Persistent high fever",
        "Chest pain",
        "Severe dehydration",
        "Confusion"
      ];
    }

    if (!aiResult.homeCare?.length) {
      aiResult.homeCare = [
        "Hydration",
        "Rest",
        "Nutrition",
        "Symptom monitoring",
        "Isolation if contagious"
      ];
    }

    if (!aiResult.recommendations?.length) {
       aiResult.recommendations = ["Consult a healthcare provider for accurate diagnosis."];
    }

    const prediction = aiResult.prediction || (aiResult.possibleConditions?.length
      ? aiResult.possibleConditions.join(', ')
      : 'Unable to determine a likely condition from the given symptoms.');

    if (userId) {
      await prisma.symptomAnalysis.create({
        data: {
          user_id: userId,
          symptoms: typeof symptoms === 'string' ? symptoms : JSON.stringify(symptoms),
          ai_response: aiResult,
          severity_level: aiResult.severity || 'Unknown',
        }
      });
    }

    return res.status(200).json({
      success: true,
      prediction,
      possibleConditions: aiResult.possibleConditions || [],
      recommendations: aiResult.recommendations,
      precautions: aiResult.precautions,
      medicineSuggestions: aiResult.medicineSuggestions,
      warningSigns: aiResult.warningSigns,
      homeCare: aiResult.homeCare,
      disclaimer: aiResult.disclaimer || "Educational purposes only. Not a medical diagnosis.",
      severity: aiResult.severity || 'Unknown',
      confidence: aiResult.confidence || 'Unknown',
      specialist: aiResult.specialist || 'General Physician',
      guidance: aiResult.guidance || {
        hydration: "Drink plenty of water.",
        diet: "Eat a balanced, easily digestible diet.",
        rest: "Get adequate sleep.",
        monitoring: "Monitor your symptoms closely."
      },
      recoveryEstimate: aiResult.recoveryEstimate || {
        minDays: 3,
        maxDays: 7,
        message: "Recovery varies by individual."
      },
      emergencyDetected: Boolean(aiResult.emergencyDetected)
    });
  } catch (error) {
    console.error('[DiseaseController] prediction failed:', error.message || error);

    // Fallback response if Gemini fails entirely to prevent empty screen
    return res.status(200).json({
      success: true,
      prediction: "Analysis temporarily unavailable",
      possibleConditions: [],
      recommendations: ["Please consult a healthcare professional directly."],
      precautions: ["Rest and monitor your symptoms."],
      medicineSuggestions: [],
      warningSigns: ["Seek immediate care if symptoms are severe."],
      homeCare: ["Rest", "Hydration"],
      disclaimer: "System error occurred. Please consult a doctor.",
      severity: "Unknown",
      confidence: "Unknown",
      specialist: "General Physician",
      guidance: {
        hydration: "Drink plenty of water.",
        diet: "Eat a balanced diet.",
        rest: "Get adequate rest.",
        monitoring: "Monitor your symptoms closely."
      },
      recoveryEstimate: {
        minDays: 3,
        maxDays: 7,
        message: "Recovery varies by individual."
      },
      emergencyDetected: false
    });
  }
});
