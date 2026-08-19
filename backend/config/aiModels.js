export const AI_MODELS = [
  "deepseek/deepseek-v4-flash:free",
  "deepseek/deepseek-chat-v3-0324:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "qwen/qwen-3-32b:free"
];

/**
 * Google Gemini Model Configuration
 * Update this when Google retires or releases new model versions
 * Latest info: https://ai.google.dev/models
 */
export const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
