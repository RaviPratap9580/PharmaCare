import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import prisma from '../config/prisma.js';
import { serializeBigInt } from '../utils/serializeBigInt.js';

const parseTokenFromRequest = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return req.cookies?.jwt;
};

const verifyTokenAndAttachUser = async (token, req) => {
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    error.authType = 'jwt';
    throw error;
  }

  console.log("decoded token:", decoded);

  const userId = decoded.id || decoded.userId || decoded.sub;
  if (!userId) {
    const error = new Error('Invalid token payload');
    error.authType = 'jwt';
    throw error;
  }

  let user;
  try {
    user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
      select: {
        id: true,
        email: true,
        status: true,
        full_name: true,
        role: true,
      }
    });
  } catch (error) {
    error.authType = 'database';
    throw error;
  }

  if (!user) {
    const error = new Error('User not found');
    error.authType = 'not_found';
    throw error;
  }

  if (user.status !== 'ACTIVE') {
    const error = new Error(`Account is suspended or banned. Contact support.`);
    error.authType = 'inactive';
    throw error;
  }

  // Convert BigInt id back to standard JS type for easy access in controllers if needed
  req.user = {
    id: Number(user.id),
    email: user.email,
    name: user.full_name,
    role: user.role,
    status: user.status
  };
};

const protect = asyncHandler(async (req, res, next) => {
  const token = parseTokenFromRequest(req);

  if (!token) {
    return res.status(401).json(serializeBigInt({
      success: false,
      message: 'Not authorized, no token provided'
    }));
  }

  try {
    await verifyTokenAndAttachUser(token, req);
    next();
  } catch (error) {
    console.error('[AuthMiddleware] Error:', error.message);

    if (error.authType === 'jwt') {
      return res.status(401).json(serializeBigInt({
        success: false,
        message: 'Your session has expired or is invalid. Please login again.'
      }));
    }

    if (error.authType === 'not_found' || error.authType === 'inactive') {
      return res.status(401).json(serializeBigInt({
        success: false,
        message: error.message
      }));
    }

    if (error.authType === 'database') {
      return res.status(500).json(serializeBigInt({
        success: false,
        message: 'Internal server error while verifying session.'
      }));
    }

    return res.status(401).json(serializeBigInt({
      success: false,
      message: 'Not authorized, session validation failed'
    }));
  }
});

const attachUserIfExists = asyncHandler(async (req, res, next) => {
  const token = parseTokenFromRequest(req);
  if (!token) {
    return next();
  }
  try {
    await verifyTokenAndAttachUser(token, req);
  } catch (error) {
    // Ignore errors for optional auth
  }
  next();
});

const admin = (req, res, next) => {
  if (req.user && String(req.user.role).toUpperCase() === 'ADMIN') {
    next();
  } else {
    res.status(403).json(serializeBigInt({
      success: false,
      message: 'Not authorized as admin'
    }));
  }
};

export { protect, admin, attachUserIfExists };
