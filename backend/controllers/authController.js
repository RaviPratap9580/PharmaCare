import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import crypto from 'crypto';
import generateToken from '../utils/generateToken.js';
import { serializeBigInt } from '../utils/serializeBigInt.js';
import { sendWelcomeEmail, sendOtpEmail } from '../services/emailService.js';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!email || !password || !phone) {
    res.status(400);
    throw new Error('Please provide email, password, and phone number');
  }


  const existingEmail = await prisma.user.findUnique({ where: { email } });
  if (existingEmail) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  const existingPhone = await prisma.profile.findUnique({ where: { phone } });
  if (existingPhone) {
    res.status(400);
    throw new Error('User already exists with this phone number');
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const fullName = name || email.split('@')[0];
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const user = await prisma.$transaction(async (tx) => {
    return await tx.user.create({
      data: {
        email,
        password_hash: passwordHash,
        full_name: fullName,
        status: 'ACTIVE',
        role: 'PATIENT',
        is_verified: false,
        verification_token: otp,
        profile: {
          create: {
            phone
          }
        }
      },
      include: { profile: true }
    });
  });

  // Asynchronously send emails
  sendOtpEmail(user.email, user.full_name, otp).catch(err => console.error('OTP email error:', err));
  
  // We do NOT generate a JWT token here. The user must verify the OTP first.
  res.status(201).json(serializeBigInt({
    success: true,
    message: "OTP sent to your email. Please verify to continue.",
    requiresOtp: true,
    email: user.email
  }));
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  console.log(`[LOGIN REQUEST] Attempting login for ${email}`);

  if (!email || !password) {
    console.log('[LOGIN FAILED] Missing email or password');
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { profile: true }
  });

  if (!user) {
    console.log(`[LOGIN FAILED] User not found for email: ${email}`);
    res.status(401);
    throw new Error('User not found');
  }
  
  console.log(`[USER FOUND] User ID: ${user.id}`);

  if (user.status !== 'ACTIVE') {
    console.log(`[LOGIN FAILED] Account status is ${user.status}`);
    res.status(401);
    throw new Error(`Account is ${user.status}. Contact support.`);
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);

  if (isMatch) {
    console.log('[PASSWORD MATCH] Password verification successful');
    const token = generateToken(res, { id: Number(user.id), email: user.email, role: user.role });
    console.log('[JWT CREATED] Token generated successfully');

    console.log('[LOGIN SUCCESS] Returning user profile');
    res.status(200).json(serializeBigInt({
      success: true,
      _id: user.id,
      name: user.full_name || email.split('@')[0],
      email: user.email,
      role: user.role,
      token
    }));
  } else {
    console.log('[LOGIN FAILED] Incorrect password');
    res.status(401);
    throw new Error('Incorrect password');
  }
});

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Private
const logoutUser = asyncHandler(async (req, res) => {
  res.cookie('jwt', '', {
    httpOnly: true,
    expires: new Date(0),
  });
  res.status(200).json(serializeBigInt({ success: true, message: 'Logged out successfully' }));
});

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        full_name: true,
        email: true,
        role: true,
        status: true,
        profile: true,
      }
    });

    console.log("req.user:", req.user);
    console.log("user from db:", serializeBigInt(user));

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    res.status(200).json(serializeBigInt({
      success: true,
      _id: user.id,
      name: user.full_name,
      email: user.email,
      role: user.role,
      profile: user.profile,
    }));
  } catch (error) {
    console.error("GET ME ERROR:", error);
    throw error;
  }
});

export { 
  loginUser, 
  registerUser, 
  logoutUser,
  getMe
};
