import nodemailer from 'nodemailer';
import HttpError from './httpError.js';

function createTransport() {
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || '';
  if (!user || !pass) {
    throw new HttpError(503, 'Email verification service is not configured.');
  }

  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const portValue = process.env.SMTP_PORT?.trim() || '465';
  const port = Number(portValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new HttpError(503, 'Email verification service configuration is invalid.');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendVerificationEmail(to, name, code) {
  const transporter = createTransport();
  const from = process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim();

  try {
    await transporter.sendMail({
      from: `E-Shop <${from}>`,
      to,
      subject: 'Your E-Shop verification code',
      text: `Hi ${name},\n\nYour E-Shop verification code is: ${code}\n\nThis code expires in 10 minutes.\n`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#0d0f1a;color:#e8eaf6;border-radius:12px;">
          <h2 style="margin:0 0 12px;color:#8b84ff;">Verify your E-Shop account</h2>
          <p style="margin:0 0 16px;color:#8892b0;">Hi ${name}, enter this 6-digit code to complete your registration:</p>
          <div style="font-size:32px;font-weight:800;letter-spacing:8px;padding:16px 20px;background:#1a1e35;border-radius:10px;text-align:center;color:#fff;">
            ${code}
          </div>
          <p style="margin:16px 0 0;font-size:13px;color:#8892b0;">This code expires in 10 minutes. If you did not request this, you can ignore this email.</p>
        </div>
      `,
    });
  } catch {
    throw new HttpError(503, 'Unable to send verification email. Check SMTP configuration.');
  }
}
