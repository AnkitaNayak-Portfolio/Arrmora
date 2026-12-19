import nodemailer from 'nodemailer';

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const createTransporter = () => {
  if (!isSmtpConfigured()) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendEmail = async ({ to, subject, html, replyTo }) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[Email Skipped - SMTP not configured] To: ${to} | Subject: ${subject}`);
    return { skipped: true };
  }
  return transporter.sendMail({
    from: process.env.SMTP_FROM || '"ARRMORA" <concierge@arrmora.com>',
    to,
    ...(replyTo && { replyTo }),
    subject,
    html,
  });
};
