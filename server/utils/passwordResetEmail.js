const nodemailer = require('nodemailer');

const smtpPort = Number(process.env.SMTP_PORT || 587);

const hasSmtpConfig = () => {
  return Boolean(
    process.env.SMTP_HOST &&
    process.env.SMTP_PORT &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    process.env.SMTP_FROM
  );
};

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, text, html }) => {
  if (!hasSmtpConfig()) {
    return false;
  }

  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject,
    text,
    html,
  });

  return true;
};

const sendPasswordResetEmail = async ({ to, fullName, resetUrl, expiresInMinutes }) => {
  const recipientName = fullName || 'Cyber Sentinel user';

  return sendEmail({
    to,
    subject: 'Reset your Cyber Sentinel password',
    text: [
      `Hello ${recipientName},`,
      '',
      'We received a request to reset your Cyber Sentinel password.',
      `Use this link within ${expiresInMinutes} minutes:`,
      resetUrl,
      '',
      'If you did not request this, you can ignore this email.',
    ].join('\n'),
    html: `
      <div style="font-family: Segoe UI, Arial, sans-serif; color: #0f172a; line-height: 1.6;">
        <p>Hello ${recipientName},</p>
        <p>We received a request to reset your Cyber Sentinel password.</p>
        <p>
          <a href="${resetUrl}" style="display: inline-block; background: #2563eb; color: #ffffff; padding: 12px 18px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Reset Password
          </a>
        </p>
        <p>This link expires in ${expiresInMinutes} minutes.</p>
        <p>If you did not request this, you can ignore this email.</p>
      </div>
    `,
  });
};

module.exports = {
  sendPasswordResetEmail,
  hasSmtpConfig,
};