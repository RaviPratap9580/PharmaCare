import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '.env');

dotenv.config({ path: envPath });

// Startup Location Validator
if (!fs.existsSync(envPath)) {
  console.error('✗ ERROR: .env file missing in backend directory!');
  console.error('Expected location:', envPath);
  process.exit(1);
}

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

import app from './app.js';
import { initDB } from './config/db_mysql2.js';
import { generateGeminiResponse } from './services/geminiService.js';

console.log('✓ Environment Loaded');

console.log(`Node Version: ${process.version}`);
console.log('Gemini SDK Status: ' + (process.env.GEMINI_API_KEY ? 'Ready' : 'Pending'));
console.log('Gemini API Key Status: ' + (process.env.GEMINI_API_KEY ? 'Loaded' : 'Missing'));

if (!process.env.GEMINI_API_KEY) {
  console.warn("WARNING: GEMINI_API_KEY is missing. AI features will not work.");
}

if (!process.env.GOOGLE_MAPS_API_KEY) {
  console.error("GOOGLE_MAPS_API_KEY missing");
  process.exit(1);
}

// Test route for Gemini
app.get('/api/test-gemini', async (req, res) => {
  try {
    const response = await generateGeminiResponse('Hello Gemini');
    res.json({ success: true, response });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5000;

// Connect to databases
const startServer = async () => {
  try {
    // We don't want the server to fail to start if DB is down.
    // initDB will log the error and we can continue.
    await initDB();

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log('✓ Server Running');
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use.`);
        process.exit(1);
      } else {
        console.error('❌ Server error:', error);
      }
    });

  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};
startServer();
