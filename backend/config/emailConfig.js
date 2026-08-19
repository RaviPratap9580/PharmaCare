import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Configuration Validation
const validateConfig = () => {
  const required = ['EMAIL_USER', 'EMAIL_PASS'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error(`[Email Service] ✗ ERROR: Missing required environment variables: ${missing.join(', ')}`);
  }
};

validateConfig();

// Defaulting to Gmail SMTP if host/port not provided
const EMAIL_HOST = process.env.EMAIL_HOST || 'smtp.gmail.com';
const EMAIL_PORT = process.env.EMAIL_PORT || '587';
const EMAIL_USER = process.env.EMAIL_USER;

console.log(`[Email Service] Configuring Nodemailer for Host: ${EMAIL_HOST} | Port: ${EMAIL_PORT} | User: ${EMAIL_USER || 'MISSING'}`);

const transporter = nodemailer.createTransport({
  host: EMAIL_HOST,
  port: EMAIL_PORT,
  secure: EMAIL_PORT === '465', // true for 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.error('[Email Service] ✗ SMTP Connection Failed:', error.message);
  } else {
    console.log('[Email Service] ✓ SMTP Connected');
  }
});

export default transporter;
