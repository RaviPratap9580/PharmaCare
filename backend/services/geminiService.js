import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import { GEMINI_MODEL } from '../config/aiModels.js';

dotenv.config();

console.log('Gemini SDK Loaded');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_TIMEOUT_MS = 120000; // 120 seconds
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

if (!GEMINI_API_KEY) {
  console.error('GEMINI_API_KEY is not set');
  throw new Error('GEMINI_API_KEY environment variable is required');
}

console.log('Gemini API Key Loaded');

const client = new GoogleGenerativeAI(GEMINI_API_KEY);

/**
 * Sleep utility for retry delays
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Parse JSON from Gemini response, handling markdown wrapping and truncation
 */
const safeParseJson = (responseText, fallback = {}) => {
  if (!responseText) {
    console.warn('[Gemini] Empty response received, returning fallback');
    return fallback;
  }

  let text = responseText.trim();
  console.log(`[Gemini] Response length: ${text.length} chars`);

  // Remove markdown wrapping
  if (text.startsWith('```json')) {
    text = text.replace(/^```json\n?/, '');
  } else if (text.startsWith('```')) {
    text = text.replace(/^```\n?/, '');
  }
  if (text.endsWith('```')) {
    text = text.replace(/\n?```$/, '');
  }
  text = text.trim();

  try {
    return JSON.parse(text);
  } catch (error) {
    console.warn('[Gemini] JSON parse failed, attempting automatic repair. Error:', error.message);
    
    try {
      let repaired = text;
      
      // If ends with a dangling comma or trailing characters
      repaired = repaired.replace(/,\s*$/, '');
      
      // Check for unclosed quotes
      const quotes = (repaired.match(/"/g) || []).length;
      if (quotes % 2 !== 0) {
        repaired += '"';
      }

      // Close missing braces and brackets
      const openBraces = (repaired.match(/\{/g) || []).length;
      const closeBraces = (repaired.match(/\}/g) || []).length;
      const openBrackets = (repaired.match(/\[/g) || []).length;
      const closeBrackets = (repaired.match(/\]/g) || []).length;
      
      // We naïvely close all open brackets, then braces.
      for (let i = 0; i < (openBrackets - closeBrackets); i++) repaired += ']';
      for (let i = 0; i < (openBraces - closeBraces); i++) repaired += '}';
      
      const parsed = JSON.parse(repaired);
      console.log('[Gemini] Truncated JSON successfully repaired');
      return parsed;
    } catch (repairError) {
      console.error('[Gemini] JSON repair failed entirely:', repairError.message);
      return fallback;
    }
  }
};

/**
 * Generate a response from Gemini with retry logic
 */
export const generateGeminiResponse = async (prompt, options = {}) => {
  const {
    temperature = 0.7,
    maxOutputTokens = 2000,
    retryCount = 0,
  } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const model = client.getGenerativeModel({ model: GEMINI_MODEL });

    console.log(`[Gemini Request Started] attempt ${retryCount + 1}/${MAX_RETRIES}`);
    const startTime = Date.now();

    const response = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature,
        maxOutputTokens,
      },
    });

    clearTimeout(timeoutId);

    const result = response.response.text();
    const duration = Date.now() - startTime;

    console.log(`[Gemini Response Received]`);
    console.log(`[Gemini Duration] ${duration}ms`);

    return result;
  } catch (error) {
    clearTimeout(timeoutId);

    console.error(`[Gemini Error] (attempt ${retryCount + 1}/${MAX_RETRIES}):`, error.message);

    const isRetryable =
      error.code === 'ECONNREFUSED' ||
      error.code === 'ETIMEDOUT' ||
      error.code === 'ENOTFOUND' ||
      error.message?.includes('timeout') ||
      error.message?.includes('429') ||
      error.message?.includes('503') ||
      error.message?.includes('502');

    if (isRetryable && retryCount < MAX_RETRIES) {
      const delayMs = RETRY_DELAY_MS * (retryCount + 1);
      console.warn(`[Gemini] Retrying in ${delayMs}ms...`);
      await sleep(delayMs);
      return generateGeminiResponse(prompt, { ...options, retryCount: retryCount + 1 });
    }

    throw error;
  }
};

/**
 * Generate a JSON response from Gemini
 */
export const generateGeminiJson = async (prompt, schema = null, options = {}) => {
  const { temperature = 0.3, maxOutputTokens = 4096, fallback = {} } = options;

  const jsonInstruction = schema
    ? `\n\nReturn ONLY a valid JSON object matching this structure:\n${JSON.stringify(schema, null, 2)}\n\nDo not return markdown. Do not return code blocks. Response must start with { and end with }`
    : '\n\nReturn ONLY valid JSON. Do not return markdown. Do not return code blocks. Response must start with { and end with }';

  const enhancedPrompt = prompt + jsonInstruction;

  const response = await generateGeminiResponse(enhancedPrompt, {
    temperature,
    maxOutputTokens,
  });

  return safeParseJson(response, fallback);
};

/**
 * Stream responses for chat
 */
export async function* generateGeminiResponseStream(prompt, options = {}) {
  const { temperature = 0.7, maxOutputTokens = 2000 } = options;

  const model = client.getGenerativeModel({ model: GEMINI_MODEL });

  console.log('[Gemini Request Started] stream mode');
  const startTime = Date.now();

  try {
    const response = await model.generateContentStream({
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature,
        maxOutputTokens,
      },
    });

    for await (const chunk of response.stream) {
      const text = chunk.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        yield {
          choices: [
            {
              delta: {
                content: text,
              },
            },
          ],
        };
      }
    }

    const duration = Date.now() - startTime;
    console.log(`[Gemini Response Received] stream mode`);
    console.log(`[Gemini Duration] ${duration}ms`);
  } catch (error) {
    console.error('[Gemini Error] Stream error:', error.message);
    throw error;
  }
}

/**
 * Analyze symptoms with structured response
 */
export const analyzeSymptoms = async (symptomsData) => {
  const { symptoms, duration, severity, age, gender } = symptomsData;

  const prompt = `You are a healthcare AI assistant providing EDUCATIONAL information only. This is NOT medical diagnosis.

Patient Details:
- Age: ${age || 'not provided'}
- Gender: ${gender || 'not provided'}
- Duration: ${duration}
- Severity: ${severity}
- Symptoms: ${Array.isArray(symptoms) ? symptoms.join(', ') : symptoms}

Analyze these symptoms and return ONLY valid JSON with this exact structure (no markdown):
{
  "possibleConditions": ["condition1", "condition2"],
  "severity": "Low/Medium/High/Critical",
  "confidence": "percentage",
  "recommendations": ["actionable advice"],
  "warningSigns": ["warning signs"],
  "recommendedSpecialist": "specialist name"
}

Important reminders:
- This is educational only, NOT a diagnosis
- Do not prescribe medications
- Recommend consulting healthcare professionals
- Be cautious about severity`;

  const schema = {
    possibleConditions: ['string'],
    severity: 'string',
    confidence: 'string',
    recommendations: ['string'],
    warningSigns: ['string'],
    recommendedSpecialist: 'string',
  };

  return generateGeminiJson(prompt, schema);
};

/**
 * Disease prediction with structured response
 */
export const diseasePredictor = async (predictionData) => {
  const { age, gender, symptoms } = predictionData;

  const prompt = `You are a healthcare guidance assistant.

IMPORTANT:
Do not provide a medical diagnosis.
Do not prescribe medicines.
Provide educational guidance only.

Input:
Age: ${age}
Gender: ${gender}
Symptoms: ${symptoms}

Return ONLY valid JSON:
{
  "prediction": "Primary predicted condition",
  "possibleConditions": ["Condition 1", "Condition 2", "Condition 3"],
  "severity": "Low/Medium/High/Critical",
  "confidence": "percentage (e.g., 80%)",
  "specialist": "Type of doctor to consult",
  "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3", "Recommendation 4", "Recommendation 5"],
    "precautions": ["Precaution 1", "Precaution 2"],
    "medicineSuggestions": [
      {
        "name": "General OTC Name",
        "purpose": "Purpose",
        "dosage": "Dosage guidance",
        "precautions": "Precautions for this medicine"
      }
    ],
    "warningSigns": ["Warning 1", "Warning 2"],
    "homeCare": ["Care 1", "Care 2"],
    "guidance": {
      "hydration": "Hydration advice",
      "diet": "Diet suggestions",
      "rest": "Rest recommendations",
      "monitoring": "Monitoring instructions"
    },
    "recoveryEstimate": {
      "minDays": 3,
      "maxDays": 7,
      "message": "Expected recovery message"
    },
    "emergencyDetected": false,
    "disclaimer": "Educational purposes only. Not a medical diagnosis."
  }
  
  Rules:
  * Always include at least 3 possible conditions.
  * Always include severity.
  * Always include confidence.
  * Always include specialist.
  * Always include at least 5 recommendations.
  * Always include at least 5 precautions.
  * Always include at least 3 medicine suggestions. (Only provide general over-the-counter medicine information). Include dosage and precautions.
  * Always include at least 3 warning signs.
  * Always include at least 5 home care suggestions.
  * Populate guidance (hydration, diet, rest, monitoring) comprehensively.
  * Provide recoveryEstimate with minDays and maxDays as numbers.
  * If symptoms indicate a medical emergency (chest pain, difficulty breathing, stroke, seizure, severe bleeding, etc.), set emergencyDetected to true.
  * Include disclaimer.`;
  
    const schema = {
      prediction: 'string',
      possibleConditions: ['string'],
      severity: 'string',
      confidence: 'string',
      specialist: 'string',
      recommendations: ['string'],
      precautions: ['string'],
      medicineSuggestions: [{
        name: 'string',
        purpose: 'string',
        dosage: 'string',
        precautions: 'string'
      }],
      warningSigns: ['string'],
      homeCare: ['string'],
      guidance: {
        hydration: 'string',
        diet: 'string',
        rest: 'string',
        monitoring: 'string'
      },
      recoveryEstimate: {
        minDays: 'number',
        maxDays: 'number',
        message: 'string'
      },
      emergencyDetected: 'boolean',
      disclaimer: 'string'
    };

  return generateGeminiJson(prompt, schema);
};

/**
 * Recovery time estimation
 */
export const estimateRecovery = async (recoveryData) => {
  const { age, severity, condition } = recoveryData;

  const prompt = `You are a healthcare AI providing EDUCATIONAL recovery estimates only.

Patient: ${age} years old
Condition: ${condition}
Severity: ${severity}

Estimate recovery timeline and provide self-care advice. Return ONLY valid JSON (no markdown):
{
  "recoveryTime": "estimated time range (e.g., 1-2 weeks)",
  "severity": "Low/Medium/High/Critical",
  "confidence": "percentage (e.g., 80%)",
  "dailyRecommendations": ["recommendation 1", "recommendation 2"],
  "selfCare": ["advice 1", "advice 2"],
  "consultDoctorIf": ["warning sign 1", "warning sign 2"],
  "disclaimer": "Educational purposes only. Not medical advice."
}

Educational purposes only. Not medical advice.`;

  const schema = {
    recoveryTime: 'string',
    severity: 'string',
    confidence: 'string',
    dailyRecommendations: ['string'],
    selfCare: ['string'],
    consultDoctorIf: ['string'],
    disclaimer: 'string',
  };

  return generateGeminiJson(prompt, schema);
};

import { diseaseMapping } from '../utils/diseaseMapping.js';

/**
 * Analyze medical reports
 */
export const analyzeMedicalReport = async (extractedText) => {
  const DISCLAIMER = 'Educational purposes only. Not a medical diagnosis. Consult healthcare professional.';

  const prompt = `You are a healthcare AI analyzing a medical report for EDUCATIONAL purposes only.

Extracted Report Text:
${extractedText.substring(0, 8000)}

Analyze this medical report and extract key information. Return ONLY valid JSON (no markdown):
{
  "summary": "brief summary of the report",
  "detectedConditions": ["condition name 1", "condition name 2"],
  "severity": "Low/Medium/High/Critical",
  "keyFindings": ["finding1", "finding2"],
  "abnormalValues": ["abnormal value1", "abnormal value2"],
  "recommendations": ["educational recommendation1"],
  "precautions": ["precaution1"],
  "followUpSuggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "estimatedRecoveryTime": "e.g., 2-8 weeks, 3-7 days, Chronic condition requiring ongoing management",
  "specialistRecommendation": "e.g., Cardiologist, General Physician",
  "disclaimer": "${DISCLAIMER}"
}

Important Rules:
- This is educational analysis only, NOT a diagnosis.
- Extract any detected diseases or conditions into detectedConditions array.
- Never leave arrays empty if possible. Generate at least 3 follow-up suggestions.
- Always provide an estimated recovery time (e.g. 5-10 days, 6-12 weeks, or "Long-term management required").
- Always provide a severity and specialist recommendation.`;

  const schema = {
    summary: 'string',
    detectedConditions: ['string'],
    severity: 'string',
    keyFindings: ['string'],
    abnormalValues: ['string'],
    recommendations: ['string'],
    precautions: ['string'],
    followUpSuggestions: ['string'],
    estimatedRecoveryTime: 'string',
    specialistRecommendation: 'string',
    disclaimer: 'string',
  };

  const fallbackAnalysis = {
    summary: "The medical report could not be fully analyzed at this time.",
    detectedConditions: [],
    severity: "Unknown",
    keyFindings: ["Analysis incomplete due to AI timeout or parsing issue."],
    abnormalValues: ["None identified"],
    recommendations: ["Please review the raw report or consult a healthcare professional."],
    precautions: ["Seek medical advice if you have concerns."],
    followUpSuggestions: ["Monitor your symptoms.", "Schedule a routine check-up.", "Consult your primary care physician.", "Rest and stay hydrated."],
    estimatedRecoveryTime: "Unable to estimate (Analysis incomplete)",
    specialistRecommendation: "General Physician",
    disclaimer: DISCLAIMER,
  };

  const analysis = await generateGeminiJson(prompt, schema, { temperature: 0.3, maxOutputTokens: 4096, fallback: fallbackAnalysis });

  // Disease mapping enhancement
  if (analysis.detectedConditions && Array.isArray(analysis.detectedConditions)) {
    for (const condition of analysis.detectedConditions) {
      const match = condition.toLowerCase().trim();
      const mappedData = diseaseMapping[match];
      
      if (mappedData) {
        // Override estimated recovery time with the mapped value
        analysis.estimatedRecoveryTime = mappedData.recovery;
        
        // Merge follow-up suggestions, prioritizing mapped suggestions
        const existingSuggestions = Array.isArray(analysis.followUpSuggestions) ? analysis.followUpSuggestions : [];
        const mergedSuggestions = [...new Set([...mappedData.suggestions, ...existingSuggestions])];
        analysis.followUpSuggestions = mergedSuggestions;
        
        // Only need one matching condition to provide a good estimate
        break;
      }
    }
  }

  // Ensure minimum requirements are met
  if (!analysis.followUpSuggestions || !Array.isArray(analysis.followUpSuggestions)) {
    analysis.followUpSuggestions = [];
  }

  const defaultSuggestions = [
    "Monitor your symptoms closely.",
    "Schedule a follow-up appointment with your doctor.",
    "Maintain a healthy diet and stay hydrated.",
    "Keep a record of your symptoms and vitals.",
    "Get adequate rest to support recovery."
  ];

  while (analysis.followUpSuggestions.length < 4) {
    const nextDefault = defaultSuggestions.find(s => !analysis.followUpSuggestions.includes(s));
    if (nextDefault) {
      analysis.followUpSuggestions.push(nextDefault);
    } else {
      break;
    }
  }

  if (!analysis.estimatedRecoveryTime || analysis.estimatedRecoveryTime.trim() === "") {
    analysis.estimatedRecoveryTime = "Consult your healthcare provider for an accurate timeline.";
  }

  return analysis;
};

/**
 * Prescription guidance
 */
export const prescriptionGuidance = async (prescriptionData) => {
  const { condition, symptoms } = typeof prescriptionData === 'string' ? { condition: prescriptionData, symptoms: '' } : prescriptionData;
  const prompt = `You are providing EDUCATIONAL prescription guidance only. Do NOT invent medicines or prescribe.

Condition/Prescription Text: ${condition}
Symptoms: ${symptoms}

Provide general educational guidance on hydration, diet, rest, and wellness based on this condition. Return ONLY valid JSON (no markdown):
{
  "hydrationAdvice": ["advice 1", "advice 2"],
  "dietSuggestions": ["suggestion 1", "suggestion 2"],
  "restRecommendations": ["recommendation 1"],
  "wellnessGuidance": ["guidance 1"],
  "seekMedicalAttentionIf": ["warning sign 1", "warning sign 2"],
  "disclaimer": "Educational purposes only. Not medical advice. Always consult a healthcare professional."
}

CRITICAL: Do NOT invent specific medicines. Do NOT provide dosages. Emphasize consulting doctors.`;

  const schema = {
    hydrationAdvice: ['string'],
    dietSuggestions: ['string'],
    restRecommendations: ['string'],
    wellnessGuidance: ['string'],
    seekMedicalAttentionIf: ['string'],
    disclaimer: 'string',
  };

  return generateGeminiJson(prompt, schema);
};

/**
 * Medicine recommendations for a disease
 */
export const recommendMedicines = async (disease) => {
  const prompt = `You are a healthcare information assistant. Never diagnose diseases. Never invent medicines. Only provide commonly known generic medicines associated with the given disease: ${disease}. Provide educational dosage information, precautions, side effects, and a medical disclaimer. If uncertain, recommend consulting a healthcare professional.

Return ONLY valid JSON (no markdown):
{
  "genericMedicines": [
    {
      "category": "string",
      "name": "string",
      "dosageGuidance": "string",
      "sideEffects": ["list of strings"],
      "precautions": ["list of strings"]
    }
  ],
  "generalAdvice": "string"
}

Remember: Educational purposes only. Always recommend consulting healthcare professionals.`;

  const schema = {
    genericMedicines: [
      {
        category: 'string',
        name: 'string',
        dosageGuidance: 'string',
        sideEffects: ['string'],
        precautions: ['string'],
      },
    ],
    generalAdvice: 'string',
  };

  return generateGeminiJson(prompt, schema);
};

export default {
  generateGeminiResponse,
  generateGeminiJson,
  generateGeminiResponseStream,
  analyzeSymptoms,
  diseasePredictor,
  estimateRecovery,
  analyzeMedicalReport,
  prescriptionGuidance,
  recommendMedicines,
};
