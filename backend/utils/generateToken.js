import jwt from 'jsonwebtoken';

const generateToken = (res, user) => {
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not defined in environment');
    throw new Error('JWT secret not configured');
  }

  // payload uses stable field names: id, email, role
  const payload = {
    id: Number(user.id || user._id || user.userId),
    email: user.email,
    role: user.role
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });

  // Diagnostic log (truncated token)
  if (process.env.NODE_ENV === 'development') {
    console.log('generateToken - JWT_SECRET set:', !!process.env.JWT_SECRET);
    console.log('generateToken - payload:', payload);
    console.log('generateToken - token:', token ? token.substr(0, 20) + '...' : token);
  }

  res.cookie('jwt', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV !== 'development', // Use secure cookies in production
    sameSite: 'lax', // Lax is a good default for auth cookies across origins in dev
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });

  return token;
};

export default generateToken;
