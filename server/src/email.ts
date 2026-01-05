import { env } from './env.js';

export async function sendPasswordResetEmail(
  toEmail: string,
  resetToken: string
): Promise<void> {
  if (!env.SENDGRID_API_KEY) {
    console.log(
      '⚠️  SendGrid not configured. Password reset token:',
      resetToken
    );
    return;
  }

  // Lazy load SendGrid to avoid import issues
  const sgMail = (await import('@sendgrid/mail')).default;
  sgMail.setApiKey(env.SENDGRID_API_KEY);

  const resetUrl = `${env.CLIENT_ORIGIN}/reset-password?token=${resetToken}`;

  const msg = {
    to: toEmail,
    from: env.SENDGRID_FROM_EMAIL,
    subject: 'Reset Your DraftDrop Password',
    text: `Click this link to reset your password: ${resetUrl}\n\nThis link will expire in 1 hour.\n\nIf you didn't request this, please ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1766A3;">Reset Your DraftDrop Password</h2>
        <p>You requested to reset your password. Click the button below to set a new password:</p>
        <div style="margin: 30px 0;">
          <a href="${resetUrl}" style="background: #1766A3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Reset Password</a>
        </div>
        <p style="color: #666; font-size: 14px;">This link will expire in 1 hour.</p>
        <p style="color: #666; font-size: 14px;">If you didn't request this password reset, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="color: #999; font-size: 12px;">DraftDrop - Your AI-Powered Writing Assistant</p>
      </div>
    `,
    trackingSettings: {
      clickTracking: {
        enable: false,
        enableText: false,
      },
      openTracking: {
        enable: false,
      },
    },
  };

  try {
    await sgMail.send(msg);
    console.log(`✅ Password reset email sent to ${toEmail}`);
  } catch (error) {
    console.error('❌ Failed to send password reset email:', error);
    throw new Error('Failed to send password reset email');
  }
}
