import nodemailer from 'nodemailer';
import { CONTACT, SITE_NAME } from '../site';

/**
 * Plain-text email over SMTP. Without SMTP settings nothing is sent. A failed
 * email is logged and never stops the form it belongs to, because the
 * application or message is already saved by then.
 */
export function isMailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

export async function sendMail(to: string, subject: string, lines: string[]): Promise<boolean> {
  if (!isMailConfigured()) return false;
  const port = Number(process.env.SMTP_PORT || 465);
  try {
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
      connectionTimeout: 10_000,
      socketTimeout: 15_000,
    });
    await transport.sendMail({
      from: { name: SITE_NAME, address: process.env.SMTP_USER! },
      to,
      subject,
      text: [...lines, 'Kind regards,', `${SITE_NAME}\n${CONTACT.address}\n${CONTACT.phone}`].join('\n\n'),
    });
    return true;
  } catch (err) {
    console.error('Email not sent:', (err as Error).message);
    return false;
  }
}

export function notifyOffice(subject: string, lines: string[]): Promise<boolean> {
  const to = process.env.NOTIFY_EMAIL || process.env.SMTP_USER;
  return to ? sendMail(to, subject, lines) : Promise.resolve(false);
}
