export const otpEmailTemplate = (name, otp) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #F8FAFC; margin: 0; padding: 0; }
        .container { max-width: 500px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
        .header { background: linear-gradient(135deg, #0D9488 0%, #14B8A6 100%); padding: 30px 20px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; }
        .content { padding: 40px 30px; text-align: center; }
        .content p { color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 20px; }
        .otp-box { background: #F1F5F9; border: 2px dashed #CBD5E1; border-radius: 12px; padding: 20px; margin: 30px 0; font-size: 36px; font-weight: 800; color: #0F766E; letter-spacing: 6px; }
        .footer { background: #F8FAFC; padding: 20px; text-align: center; border-top: 1px solid #E2E8F0; }
        .footer p { color: #94A3B8; font-size: 13px; margin: 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Verify Your Account</h1>
        </div>
        <div class="content">
            <p>Hi ${name},</p>
            <p>Thank you for signing up for PharmaCare. Please use the following 6-digit OTP to complete your registration process.</p>
            <div class="otp-box">
                ${otp}
            </div>
            <p>This code will expire in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
        </div>
        <div class="footer">
            <p>&copy; ${new Date().getFullYear()} PharmaCare. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
`;
