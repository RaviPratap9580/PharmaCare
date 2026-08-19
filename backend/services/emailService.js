import transporter from '../config/emailConfig.js';
import { welcomeEmailTemplate } from '../templates/welcomeEmail.js';
import { verificationEmailTemplate } from '../templates/verificationEmail.js';
import { resetPasswordEmailTemplate } from '../templates/resetPasswordEmail.js';
import { otpEmailTemplate } from '../templates/otpEmail.js';
import dotenv from 'dotenv';

dotenv.config();

const EMAIL_FROM = process.env.EMAIL_FROM || '"PharmaCare" <noreply@pharmacare.com>';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const sendEmail = async (mailOptions, retries = 3) => {
  try {
    const info = await transporter.sendMail({
      ...mailOptions,
      // Ensure timeout is configured for the actual sending process
      timeout: 10000, 
    });
    console.log(`[Email Service] ✓ Email sent successfully: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`[Email Service] ✗ Error sending email to ${mailOptions.to}:`, error.message);
    
    // Retry on specific transient errors
    const isTransientError = error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT' || error.code === 'ESOCKET';
    
    if (retries > 0 && isTransientError) {
      console.log(`[Email Service] ⟳ Retrying email to ${mailOptions.to}... (${retries} retries left)`);
      // Wait for 1 second before retrying
      await new Promise(res => setTimeout(res, 1000));
      return sendEmail(mailOptions, retries - 1);
    } else {
      console.error(`[Email Service] ✗ Final failure for email to ${mailOptions.to}`);
      throw error;
    }
  }
};

export const sendWelcomeEmail = async (email, name) => {
  const mailOptions = {
    from: EMAIL_FROM,
    to: email,
    subject: 'Welcome to PharmaCare!',
    html: welcomeEmailTemplate(name, CLIENT_URL)
  };
  return sendEmail(mailOptions);
};

export const sendVerificationEmail = async (email, name, token) => {
  const verificationUrl = `${CLIENT_URL}/verify-email?token=${token}`;
  const mailOptions = {
    from: EMAIL_FROM,
    to: email,
    subject: 'Verify Your PharmaCare Account',
    html: verificationEmailTemplate(name, verificationUrl)
  };
  return sendEmail(mailOptions);
};

export const sendPasswordResetEmail = async (email, name, token) => {
  const resetUrl = `${CLIENT_URL}/reset-password?token=${token}`;
  const mailOptions = {
    from: EMAIL_FROM,
    to: email,
    subject: 'Reset Your PharmaCare Password',
    html: resetPasswordEmailTemplate(name, resetUrl)
  };
  return sendEmail(mailOptions);
};

export const sendOtpEmail = async (email, name, otp) => {
  const mailOptions = {
    from: EMAIL_FROM,
    to: email,
    subject: 'Your PharmaCare Verification Code',
    html: otpEmailTemplate(name, otp)
  };
  return sendEmail(mailOptions);
};
