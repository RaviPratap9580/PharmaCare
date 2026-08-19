import crypto from 'crypto';

/**
 * Generates a random secure hex token for email verification
 * @returns {string} Random hex token
 */
const generateVerificationToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

export default generateVerificationToken;
