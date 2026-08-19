import asyncHandler from 'express-async-handler';
import prisma from '../config/prisma.js';

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = asyncHandler(async (req, res) => {
  const totalUsers = await prisma.user.count();
  const totalChatSessions = await prisma.chatSession.count();
  const totalBmiRecords = await prisma.bMIRecord.count();
  
  res.json({
    totalUsers,
    totalChatSessions,
    totalBmiRecords,
  });
});

export { getAdminStats };
