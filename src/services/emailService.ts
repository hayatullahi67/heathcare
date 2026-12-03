import emailjs from '@emailjs/browser';

export interface EmailNotificationPayload {
  toEmail: string;
  toName: string;
  subject: string;
  message: string;
  referralId?: string;
}

const env = import.meta.env as Record<string, string | undefined>;
const SERVICE_ID = (env.EMAILJS_SERVICE_ID || env.VITE_EMAILJS_SERVICE_ID || '').trim();
const TEMPLATE_ID = (env.EMAILJS_TEMPLATE_ID || env.VITE_EMAILJS_TEMPLATE_ID || '').trim();
const PUBLIC_KEY = (env.EMAILJS_PUBLIC_KEY || env.VITE_EMAILJS_PUBLIC_KEY || '').trim();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmailJsConfigured = (): boolean =>
  Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

/**
 * Sends a transactional notification email via EmailJS.
 * Always non-throwing so email delivery issues never disrupt core clinical workflows.
 */
export const sendEmailNotification = async (
  payload: EmailNotificationPayload
): Promise<{ sent: boolean; reason?: string }> => {
  const cleanEmail = payload.toEmail?.trim();

  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    return { sent: false, reason: 'Invalid or missing recipient email' };
  }

  if (!isEmailJsConfigured()) {
    console.info(
      `[EmailJS] Skipped email to ${cleanEmail} ("${payload.subject}") — add EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, and EMAILJS_PUBLIC_KEY to your .env file (or Vercel Environment Variables) to enable live email delivery.`
    );
    return { sent: false, reason: 'EmailJS environment variables not configured' };
  }

  const timestamp = new Date().toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const templateParams = {
    to_email: cleanEmail,
    to_name: payload.toName?.trim() || 'CareLink User',
    subject: payload.subject,
    message: payload.message,
    referral_id: payload.referralId || 'N/A',
    app_name: 'Central Bank of Nigeria — Lafia Branch Medical Portal',
    timestamp
  };

  try {
    await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, {
      publicKey: PUBLIC_KEY
    });
    return { sent: true };
  } catch (err) {
    console.warn(`[EmailJS] Failed to send email to ${cleanEmail}:`, err);
    return { sent: false, reason: 'EmailJS request failed' };
  }
};
