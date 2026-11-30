/**
 * Hiring-portal email alerts (Resend, free tier — one API key).
 *
 * Server-only: RESEND_API_KEY is read from the environment and never
 * exposed to the browser. A missing key or a failed send must NEVER
 * break the apply flow — callers treat this as fire-and-forget.
 */

import { Resend } from 'resend';

const ALERT_FROM = 'onboarding@resend.dev';
const ALERT_TO = 'spidersportsclubut@gmail.com';

export interface HiringAlert {
  applicationId: string;
  role: string;
  name: string;
  email: string;
}

function getResend(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(
      '[hiring-alert] RESEND_API_KEY is not set — hiring alert email skipped.'
    );
    return null;
  }
  return new Resend(apiKey);
}

/**
 * Send the new-application alert to the club inbox. Returns true when
 * the email was accepted by Resend, false otherwise — never throws.
 */
export async function sendHiringAlert({
  applicationId,
  role,
  name,
  email,
}: HiringAlert): Promise<boolean> {
  const resend = getResend();
  if (!resend) return false;

  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.spidersportsclub.com';
  const adminUrl = `${origin}/staff/admin/applications/${applicationId}`;

  try {
    const { error } = await resend.emails.send({
      from: ALERT_FROM,
      to: ALERT_TO,
      subject: `New ${role} application — ${name}`,
      text: [
        `A new application came in on the Spider Sports Club hiring portal.`,
        ``,
        `Role: ${role}`,
        `Name: ${name}`,
        `Email: ${email}`,
        ``,
        `Review it here: ${adminUrl}`,
      ].join('\n'),
    });
    if (error) {
      console.error('[hiring-alert] Resend send failed:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[hiring-alert] Resend send failed:', err);
    return false;
  }
}
