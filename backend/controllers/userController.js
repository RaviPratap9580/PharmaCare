import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { serializeBigInt } from '../utils/serializeBigInt.js';
import { generateUserPdf } from '../services/pdfService.js';

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  let user;

  try {
    user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { profile: true }
    });
  } catch (error) {
    console.error('User profile lookup failed:', error);
    res.status(500);
    throw new Error('Unable to retrieve user profile');
  }

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json(serializeBigInt({
    _id: user.id,
    name: user.full_name || user.email?.split('@')[0],
    email: user.email,
    role: user.role,
    phone: user.profile?.phone,
    profile: {
      avatar: user.profile_image,
      address: {
        street: user.profile?.address_line1,
        city: user.profile?.city,
        state: user.profile?.state,
        postalCode: user.profile?.postal_code,
        country: user.profile?.country
      }
    }
  }));
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const { name, phone, address_line1, city, state, postal_code, country, email } = req.body;

  const data = {
    full_name: name,
    profile: {
      upsert: {
        create: {
          phone,
          address_line1,
          city,
          state,
          postal_code,
          country
        },
        update: {
          phone,
          address_line1,
          city,
          state,
          postal_code,
          country
        }
      }
    }
  };

  // Allow email updates if provided (might want OTP verification in a full production system)
  if (email && email !== req.user.email) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(400);
      throw new Error('Email already in use');
    }
    data.email = email;
  }

  const updatedUser = await prisma.user.update({
    where: { id: req.user.id },
    data,
    include: { profile: true }
  });

  res.json(serializeBigInt({
    success: true,
    _id: updatedUser.id,
    name: updatedUser.full_name,
    email: updatedUser.email,
    role: updatedUser.role,
    phone: updatedUser.profile?.phone,
    message: 'Profile updated successfully'
  }));
});

// @desc    Update user password
// @route   PUT /api/users/password
// @access  Private
const updateUserPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await prisma.user.findUnique({
    where: { id: req.user.id }
  });

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
  if (!isMatch) {
    res.status(401);
    throw new Error('Incorrect current password');
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(newPassword, salt);

  await prisma.user.update({
    where: { id: req.user.id },
    data: { password_hash: passwordHash }
  });

  res.json(serializeBigInt({ success: true, message: 'Password updated successfully' }));
});

// @desc    Download user data as PDF
// @route   GET /api/users/download-data
// @access  Private
const downloadUserData = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      profile: true,
      orders: true,
      prescriptions: true,
      activityLogs: true,
      appointments: true,
    }
  });

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Strip sensitive info like password_hash
  delete user.password_hash;
  
  await generateUserPdf(user, res);
});

// @desc    Upload profile picture
// @route   POST /api/users/profile-picture
// @access  Private
const uploadProfilePicture = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No image file provided');
  }

  const imageUrl = `/${req.file.path.replace(/\\/g, '/')}`;

  await prisma.user.update({
    where: { id: req.user.id },
    data: { profile_image: imageUrl }
  });

  res.json(serializeBigInt({
    success: true,
    imageUrl,
    message: 'Profile picture updated successfully'
  }));
});

export { getUserProfile, updateUserProfile, updateUserPassword, downloadUserData, uploadProfilePicture };
