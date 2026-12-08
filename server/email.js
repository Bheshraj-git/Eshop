import nodemailer from 'nodemailer';
import HttpError from './httpError.js';

function emailContent(name, code) {
  return {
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
  };
}

async function sendViaWebhook(webhookUrl, to, name, code) {
  const { subject, text, html } = emailContent(name, code);
  const secret = process.env.EMAIL_WEBHOOK_SECRET?.trim() || '';
  const response = await fetch(webhookUrl, {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret, to, subject, text, html }),
  });
  if (!response.ok) {
    throw new HttpError(503, 'Unable to send verification email via webhook.');
  }
}

async function sendViaResend(apiKey, to, name, code) {
  const from = process.env.SMTP_FROM?.trim() || 'E-Shop <onboarding@resend.dev>';
  const { subject, text, html } = emailContent(name, code);
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to: [to], subject, text, html }),
  });
  if (!response.ok) {
    throw new HttpError(503, 'Unable to send verification email via Resend.');
  }
}

async function sendViaBrevo(apiKey, to, name, code) {
  const senderEmail = process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim();
  if (!senderEmail) {
    throw new HttpError(503, 'Set SMTP_FROM or SMTP_USER for Brevo sender email.');
  }
  const { subject, text, html } = emailContent(name, code);
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    signal: AbortSignal.timeout(10000),
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sender: { name: 'E-Shop', email: senderEmail },
      to: [{ email: to, name }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });
  if (!response.ok) {
    throw new HttpError(503, 'Unable to send verification email via Brevo.');
  }
}

function createSmtpTransport() {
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
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
    auth: { user, pass },
  });
}

export async function sendVerificationEmail(to, name, code) {
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    return sendViaWebhook(webhookUrl, to, name, code);
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    return sendViaResend(resendKey, to, name, code);
  }

  const brevoKey = process.env.BREVO_API_KEY?.trim();
  if (brevoKey) {
    return sendViaBrevo(brevoKey, to, name, code);
  }

  const transporter = createSmtpTransport();
  const from = process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim();
  const { subject, text, html } = emailContent(name, code);

  try {
    await transporter.sendMail({
      from: `E-Shop <${from}>`,
      to,
      subject,
      text,
      html,
    });
  } catch {
    throw new HttpError(503, 'Unable to send verification email. Check SMTP configuration or use RESEND_API_KEY / BREVO_API_KEY on Render.');
  }
}
