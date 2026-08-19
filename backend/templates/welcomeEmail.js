export const welcomeEmailTemplate = (userName, clientUrl) => `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f7f6; color: #333; margin: 0; padding: 0; }
        .container { max-w-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
        .header { background: #0D9488; padding: 30px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 1px; }
        .content { padding: 40px 30px; }
        .content h2 { color: #111827; font-size: 20px; margin-top: 0; }
        .content p { color: #4b5563; line-height: 1.6; margin-bottom: 24px; }
        .btn { display: inline-block; padding: 12px 24px; background-color: #0D9488; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; }
        .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 14px; color: #64748b; border-top: 1px solid #e2e8f0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Welcome to PharmaCare</h1>
        </div>
        <div class="content">
            <h2>Hi ${userName},</h2>
            <p>We are absolutely thrilled to have you on board! PharmaCare is your modern, all-in-one healthcare platform designed to give you secure access to medical reports, health insights, and personal care management.</p>
            <p>Get started by exploring your personalized dashboard.</p>
            <a href="${clientUrl}/dashboard" class="btn">Go to Dashboard</a>
        </div>
        <div class="footer">
            <p>&copy; ${new Date().getFullYear()} PharmaCare. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
`;
