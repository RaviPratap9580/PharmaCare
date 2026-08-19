import asyncHandler from 'express-async-handler';
import prisma from '../config/prisma.js';
import { generateGeminiJson } from '../services/geminiService.js';
import { serializeBigInt } from '../utils/serializeBigInt.js';

const getBMICategory = (bmi) => {
  if (bmi < 18.5) return 'Underweight';
  if (bmi >= 18.5 && bmi < 25) return 'Normal';
  if (bmi >= 25 && bmi < 30) return 'Overweight';
  if (bmi >= 30 && bmi < 35) return 'Obesity Class I';
  if (bmi >= 35 && bmi < 40) return 'Obesity Class II';
  return 'Severe Obesity';
};

const analyzeBMIWithGemini = async (data) => {
  const { age, gender, height, weight, bmi, category, activityLevel, goal, medicalConditions, dietPreference } = data;

  const prompt = `You are a healthcare AI providing an educational BMI analysis and personalized wellness plan.
DO NOT diagnose diseases. Do not prescribe medicines.

Patient Details:
- Age: ${age}
- Gender: ${gender}
- Height: ${height} cm
- Weight: ${weight} kg
- BMI: ${bmi} (${category})
- Activity Level: ${activityLevel}
- Goal: ${goal || 'Maintain Weight'}
- Medical Conditions: ${medicalConditions || 'None'}
- Diet Preference: ${dietPreference || 'No preference'}

Based on this information, generate a personalized health insights JSON. Include daily calories, water, protein, carbs, fats, a diet plan (Breakfast, Mid-Morning, Lunch, Evening Snack, Dinner), exercise routine, precautions, habits, foods to eat/avoid, and a timeline.

Return ONLY valid JSON with this exact structure (no markdown):
{
  "summary": "Brief summary",
  "healthStatus": "Detailed health status",
  "idealWeightRange": "e.g., 60kg - 72kg",
  "dailyCalories": "e.g., 2000 kcal",
  "dailyProtein": "e.g., 75g",
  "dailyWater": "e.g., 3.2 Liters",
  "dailyCarbs": "e.g., 250g",
  "dailyFats": "e.g., 60g",
  "dietPlan": [
    { "meal": "Breakfast", "food": "Description" },
    { "meal": "Mid-Morning", "food": "Description" },
    { "meal": "Lunch", "food": "Description" },
    { "meal": "Evening Snack", "food": "Description" },
    { "meal": "Dinner", "food": "Description" }
  ],
  "exercisePlan": ["exercise 1", "exercise 2", "exercise 3"],
  "precautions": ["precaution 1", "precaution 2"],
  "recommendedHabits": ["habit 1", "habit 2"],
  "foodsToAvoid": ["food 1", "food 2"],
  "foodsToEat": ["food 1", "food 2"],
  "sleepRecommendation": "e.g., 7-8 hours",
  "motivation": "Motivational quote",
  "estimatedTimeline": "e.g., 3-4 months"
}

Important:
This information is educational only and not a substitute for professional medical advice.`;

  const schema = {
    summary: 'string',
    healthStatus: 'string',
    idealWeightRange: 'string',
    dailyCalories: 'string',
    dailyProtein: 'string',
    dailyWater: 'string',
    dailyCarbs: 'string',
    dailyFats: 'string',
    dietPlan: [{ meal: 'string', food: 'string' }],
    exercisePlan: ['string'],
    precautions: ['string'],
    recommendedHabits: ['string'],
    foodsToAvoid: ['string'],
    foodsToEat: ['string'],
    sleepRecommendation: 'string',
    motivation: 'string',
    estimatedTimeline: 'string'
  };

  return generateGeminiJson(prompt, schema);
};

export const analyzeBMI = async (req, res) => {
  try {
    console.log("==========================================");
    console.log("[BMI] New Analysis Request");
    console.log("[BMI] Request Body:", JSON.stringify(req.body, null, 2));
    
    const { age, gender, height, weight, activityLevel, goal, medicalConditions, dietPreference } = req.body;
    
    if (!req.user || !req.user.id) {
      console.warn("[BMI] Validation failed: user missing or unauthenticated");
      return res.status(401).json({ success: false, message: 'Unauthorized: User ID missing' });
    }

    const userId = Number(req.user.id);
    console.log("[BMI] Authenticated User ID:", userId);

    if (!age || !gender || !height || !weight || !activityLevel) {
      console.warn("[BMI] Validation failed: Missing required fields");
      return res.status(400).json({ success: false, message: 'Age, gender, height, weight, and activityLevel are required.' });
    }

    // Calculate BMI: Weight(kg) / Height(m)^2
    const heightInMeters = height / 100;
    const bmi = parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(1));
    const category = getBMICategory(bmi);

    console.log(`[BMI] Calculated - Height: ${height}cm (${heightInMeters}m), Weight: ${weight}kg`);
    console.log(`[BMI] Final Result - Score: ${bmi}, Category: ${category}`);

    let analysis;
    try {
      console.log("[BMI] Attempting Gemini AI Generation...");
      analysis = await analyzeBMIWithGemini({
        age, gender, height, weight, bmi, category, activityLevel, goal, medicalConditions, dietPreference
      });
      console.log("[BMI] Gemini AI Generation Successful");
    } catch (error) {
      console.error('[BMI ERROR] Gemini API failed:', error.message);
      console.error(error.stack);
      console.log("[BMI] Falling back to local offline generation");
      
      analysis = {
        summary: `Your BMI is ${bmi}, which is considered ${category}. This is a basic analysis because our AI is temporarily unavailable.`,
        healthStatus: `You are currently in the ${category} category based on your height of ${height}cm and weight of ${weight}kg.`,
        idealWeightRange: `${(18.5 * heightInMeters * heightInMeters).toFixed(1)}kg - ${(24.9 * heightInMeters * heightInMeters).toFixed(1)}kg`,
        dailyCalories: '2000 kcal (Estimated)',
        dailyProtein: '50-70g (Estimated)',
        dailyWater: '2.5 - 3.5 Liters',
        dailyCarbs: '200-250g (Estimated)',
        dailyFats: '50-70g (Estimated)',
        dietPlan: [
          { meal: "Breakfast", food: "Oatmeal with fruits and nuts" },
          { meal: "Mid-Morning", food: "A piece of fruit or handful of almonds" },
          { meal: "Lunch", food: "Lean protein (chicken/tofu), complex carbs (brown rice), and vegetables" },
          { meal: "Evening Snack", food: "Green tea and roasted chickpeas" },
          { meal: "Dinner", food: "Light soup, grilled vegetables, and lean protein" }
        ],
        exercisePlan: ["30 minutes of brisk walking", "Light stretching", "Basic bodyweight exercises (squats, push-ups)"],
        precautions: ["Stay hydrated", "Avoid eating late at night", "Monitor portion sizes"],
        recommendedHabits: ["Drink water before meals", "Get at least 7-8 hours of sleep", "Take regular breaks if working at a desk"],
        foodsToAvoid: ["Excessive sugar", "Deep fried foods", "Processed meats"],
        foodsToEat: ["Fresh vegetables", "Whole grains", "Lean proteins", "Fruits"],
        sleepRecommendation: "7-8 hours",
        motivation: "Every small step counts towards a healthier you!",
        estimatedTimeline: "3-6 months for visible changes"
      };
    }
    
    if (!analysis.disclaimer) {
      analysis.disclaimer = "This information is educational only and not a substitute for professional medical advice.";
    }

    let record = null;
    if (userId) {
      try {
        console.log(`[BMI] Saving history record for User ${userId}`);
        record = await prisma.bMIRecord.create({
          data: {
            user_id: userId,
            age: parseInt(age),
            gender,
            height: parseFloat(height),
            weight: parseFloat(weight),
            bmi,
            category,
            analysis,
          }
        });
        console.log("[BMI] Database Save Result: Success, Record ID:", record.id.toString());
      } catch (dbError) {
        console.error("[BMI ERROR] Database Save Failed:", dbError);
        // Do not crash the API if DB save fails, just return the analysis
      }
    } else {
      console.log("[BMI] Unauthenticated User - Skipping database save");
    }

    console.log("[BMI] Final API Response sent with success: true");
    console.log("==========================================");
    
    return res.status(200).json(serializeBigInt({ success: true, bmi, category, analysis, record }));

  } catch (error) {
    console.error("==========================================");
    console.error("[CRITICAL BMI ERROR]", error);
    console.error(error.stack);
    console.error("==========================================");
    
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

export const getBMIHistory = asyncHandler(async (req, res) => {
  if (!req.user || !req.user.id) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }
  const userId = Number(req.user.id);

  if (!userId) {
    res.status(401);
    throw new Error('Not authorized');
  }

  const records = await prisma.bMIRecord.findMany({
    where: { user_id: userId },
    orderBy: { created_at: 'desc' }
  });

  const serializedRecords = records.map(record => ({
    ...record,
    id: record.id ? record.id.toString() : record.id,
    user_id: record.user_id ? record.user_id.toString() : record.user_id
  }));

  res.status(200).json({ success: true, records: serializedRecords });
});

export const deleteBMIRecord = asyncHandler(async (req, res) => {
  if (!req.user || !req.user.id) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }
  const userId = Number(req.user.id);
  const { id } = req.params;

  if (!userId) {
    res.status(401);
    throw new Error('Not authorized');
  }

  const record = await prisma.bMIRecord.findFirst({
    where: { 
      id: BigInt(id),
      user_id: userId 
    }
  });

  if (!record) {
    res.status(404);
    throw new Error('Record not found');
  }

  await prisma.bMIRecord.delete({
    where: { id: BigInt(id) }
  });

  res.status(200).json({ success: true, message: 'Record deleted successfully' });
});
