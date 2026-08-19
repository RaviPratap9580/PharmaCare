import asyncHandler from 'express-async-handler';
import prisma from '../config/prisma.js';
import generateToken from '../utils/generateToken.js';
import { sendWelcomeEmail } from '../services/emailService.js';
import { serializeBigInt } from '../utils/serializeBigInt.js';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { sendPasswordResetEmail, sendVerificationEmail } from '../services/emailService.js';

// @desc    Verify email address using token
// @route   POST /api/email/verify
// @access  Public
export const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'User not found' });
    }

    if (user.is_verified) {
      return res.status(400).json({ success: false, message: 'Account is already verified' });
    }

    if (user.verification_token !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    // Verify user and clear OTP
    await prisma.user.update({
      where: { id: user.id },
      data: {
        is_verified: true,
        verification_token: null,
      },
    });

    // Send Welcome Email
    sendWelcomeEmail(user.email, user.full_name).catch(err => console.error('Welcome email error:', err));

    // Generate JWT token for auto-login
    const token = generateToken(res, { id: Number(user.id), email: user.email, role: user.role });

    res.status(200).json(serializeBigInt({
      success: true,
      message: 'Email verified successfully',
      id: user.id,
      name: user.full_name,
      email: user.email,
      role: user.role,
      token
    }));
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ success: false, message: 'Server error during verification' });
  }
};

// @desc    Request a password reset email
// @route   POST /api/email/forgot-password
// @access  Public
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    // For security reasons, do not reveal if the email exists
    return res.status(200).json({ success: true, message: 'If that email address is in our database, we will send you an email to reset your password.' });
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  const tokenExpiration = new Date(Date.now() + 3600000); // 1 hour

  await prisma.user.update({
    where: { id: user.id },
    data: {
      reset_password_token: resetToken,
      reset_password_expires: tokenExpiration
    }
  });

  // Send email asynchronously
  sendPasswordResetEmail(user.email, user.full_name, resetToken)
    .catch(err => console.error('Failed to send password reset email:', err));

  res.status(200).json({ success: true, message: 'If that email address is in our database, we will send you an email to reset your password.' });
});

// @desc    Reset password using token
// @route   POST /api/email/reset-password
// @access  Public
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;

  const user = await prisma.user.findFirst({
    where: {
      reset_password_token: token,
      reset_password_expires: {
        gt: new Date() // Must not be expired
      }
    }
  });

  if (!user) {
    return res.status(400).json({ success: false, message: 'Invalid or expired password reset token.' });
  }

  // Hash new password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(newPassword, salt);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password_hash: hashedPassword,
      reset_password_token: null,
      reset_password_expires: null
    }
  });

  res.status(200).json({ success: true, message: 'Password has been reset successfully. You can now login.' });
});

// @desc    Resend verification email
// @route   POST /api/email/resend-verification
// @access  Public
export const resendVerificationEmail = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    return res.status(200).json({ success: true, message: 'If your email is not verified, a new verification link has been sent.' });
  }

  if (user.is_verified) {
    return res.status(400).json({ success: false, message: 'Email is already verified.' });
  }

  // Generate new token
  const verificationToken = crypto.randomBytes(32).toString('hex');

  await prisma.user.update({
    where: { id: user.id },
    data: { verification_token: verificationToken }
  });

  // Send email asynchronously
  sendVerificationEmail(user.email, user.full_name, verificationToken)
    .catch(err => console.error('Failed to send verification email:', err));

  res.status(200).json({ success: true, message: 'If your email is not verified, a new verification link has been sent.' });
});
