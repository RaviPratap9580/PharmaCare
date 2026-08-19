/**
 * SMS Service Abstraction Layer
 * Supports Twilio, MSG91, Fast2SMS (currently mocked for development)
 */

export const sendSMS = async (phone, message) => {
  const provider = process.env.SMS_PROVIDER || 'mock';

  console.log(`\n[SMS] Attempting to send OTP to ${phone} via ${provider.toUpperCase()}`);

  try {
    switch (provider.toLowerCase()) {
      case 'twilio':
        return await sendViaTwilio(phone, message);
      case 'msg91':
        return await sendViaMsg91(phone, message);
      case 'fast2sms':
        return await sendViaFast2SMS(phone, message);
      case 'mock':
      default:
        console.log(`[SMS SUCCESS] (Mocked) OTP sent successfully to ${phone}`);
        console.log(`[SMS MESSAGE]: ${message}\n`);
        return { success: true, message: 'SMS sent (mocked)' };
    }
  } catch (error) {
    console.error('\n[SMS ERROR] Failed to send OTP.');
    console.error(`[PROVIDER ERROR DETAILS]: ${error.message}\n`);
    // Swallowing error to allow registration to proceed even if SMS fails
    // In strict production, you might want to throw error.
  }
};

const sendViaTwilio = async (phone, message) => {
  if (!process.env.TWILIO_SID || !process.env.TWILIO_AUTH_TOKEN) {
    throw new Error('Twilio credentials are missing in .env');
  }
  // const twilio = require('twilio');
  // const client = new twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
  // await client.messages.create({ body: message, to: phone, from: process.env.TWILIO_PHONE_NUMBER });
  console.log(`[SMS] Twilio implementation active for ${phone}`);
  return { success: true };
};

const sendViaMsg91 = async (phone, message) => {
  if (!process.env.MSG91_AUTH_KEY) {
    throw new Error('MSG91 credentials are missing in .env');
  }
  console.log(`[SMS] MSG91 implementation active for ${phone}`);
  return { success: true };
};

const sendViaFast2SMS = async (phone, message) => {
  if (!process.env.FAST2SMS_AUTH_KEY) {
    throw new Error('Fast2SMS credentials are missing in .env');
  }
  console.log(`[SMS] Fast2SMS implementation active for ${phone}`);
  return { success: true };
};
