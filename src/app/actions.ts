'use server';

import { headers } from 'next/headers';
import { after } from 'next/server';
import { APPLICATION_FORMS, APPLICATION_LABEL, MESSAGE_TOPICS, type ApplicationKind, type FormResult, type MessageTopic } from './lib/forms';
import { CONTACT, siteUrl } from './lib/site';
import { isDatabaseConfigured } from './lib/server/db';
import { addSubscriber, createApplication, createMessage } from './lib/server/inbox';
import { notifyOffice, sendMail } from './lib/server/mail';
import { sniffImageType } from './lib/server/media';
import { looksLikeBot, rateLimit } from './lib/server/security';

/** The public forms: applications, contact and the newsletter. */

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
const PHONE = /^\+?[0-9 ().-]{7,40}$/;
const MAX_IMAGE = 900_000;
const FALLBACK = `Write to us at ${CONTACT.email} instead.`;

const text = (form: FormData, key: string, max = 300) =>
  String(form.get(key) ?? '').replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);

/**
 * Turns away scripts. People never see the "url_confirm" field, take a few
 * seconds to fill in a form, and send only a handful of them an hour.
 */
async function refuse(form: FormData, bucket: string, limit: number): Promise<FormResult | null> {
  const h = await headers();
  if (text(form, 'url_confirm') || looksLikeBot(h.get('user-agent'))) return { error: `We could not accept this form. ${FALLBACK}` };
  const openedAt = Number(form.get('opened_at'));
  if (!openedAt || Date.now() - openedAt < 2500) return { error: 'That was very quick. Please check the form and send it again.' };
  const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!rateLimit(`${bucket}:${ip}`, limit, 60 * 60 * 1000)) return { error: `You have sent this form several times in the last hour. ${FALLBACK}` };
  if (!isDatabaseConfigured()) return { error: `This form is not working at the moment. ${FALLBACK}` };
  return null;
}

const failed = (err: unknown): FormResult => {
  console.error('Form not saved:', (err as Error).message);
  return { error: `Something went wrong on our side and nothing was sent. ${FALLBACK}` };
};

export async function applyAction(_prev: FormResult, form: FormData): Promise<FormResult> {
  const kind = text(form, 'kind') as ApplicationKind;
  if (!Object.hasOwn(APPLICATION_FORMS, kind)) return { error: 'Reload the page and try again.' };

  const fields: Record<string, string> = {};
  const values: Record<string, string> = {};
  for (const f of APPLICATION_FORMS[kind].fields) {
    const value = f.type === 'checks'
      ? form.getAll(f.name).map(String).filter(v => f.options!.includes(v)).join(', ')
      : text(form, f.name, f.max);
    if (f.required && !value) fields[f.name] = f.type === 'select' || f.type === 'checks' ? 'Choose an option.' : 'Fill in this field.';
    else if (value && f.type === 'select' && !f.options!.includes(value)) fields[f.name] = 'Choose an option.';
    else if (value && f.type === 'email' && !EMAIL.test(value)) fields[f.name] = 'Enter an email address we can reply to.';
    else if (value && f.type === 'tel' && !PHONE.test(value)) fields[f.name] = 'Use digits with the country code, for example +254 712 345 678.';
    else if (value && f.type === 'url' && !/^https?:\/\/\S+\.\S+$/i.test(value)) fields[f.name] = 'Start the address with https://';
    values[f.name] = value;
  }
  if (values.name && values.name.length < 2) fields.name = 'Enter a full name.';
  if (form.get('agree') !== 'on') fields.agree = 'Please confirm before sending.';

  let image: { bytes: Uint8Array; type: string } | null = null;
  const file = form.get('image');
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_IMAGE) fields.image = 'That picture is too large. Choose a smaller one.';
    else {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const type = sniffImageType(bytes);
      if (type) image = { bytes, type };
      else fields.image = 'Choose a JPEG, PNG or WebP picture.';
    }
  }
  if (Object.keys(fields).length) return { error: 'Please check the highlighted fields.', fields };

  const refused = await refuse(form, 'apply', 6);
  if (refused) return refused;

  const { name, organisation, email: rawEmail, phone, ...rest } = values;
  const email = rawEmail.toLowerCase();
  try {
    const reference = await createApplication({
      kind, name, organisation: organisation || null, email, phone: phone || null, image,
      details: Object.fromEntries(Object.entries(rest).filter(([, v]) => v)),
    });
    if (!reference) return { error: 'We already have an application from this email address. We will be in touch about that one.' };
    after(async () => {
      await sendMail(email, 'We have your application', [
        `Dear ${name},`,
        `Thank you for applying to join Green Globe Realisation. Your reference is ${reference}.`,
        'Someone from the team will read it and write to you at this address.',
      ]);
      await notifyOffice(`New ${APPLICATION_LABEL[kind].toLowerCase()} application`, [
        `${organisation || name} has applied. The reference is ${reference}.`, `Read it at ${siteUrl()}/admin/applications`,
      ]);
    });
    return { ok: true, message: `Thank you. Your application has reached us and the reference is ${reference}. We will write to ${email}.` };
  } catch (err) {
    return failed(err);
  }
}

export async function messageAction(_prev: FormResult, form: FormData): Promise<FormResult> {
  const topic = text(form, 'topic') as MessageTopic;
  const name = text(form, 'name', 120);
  const email = text(form, 'email', 254).toLowerCase();
  const message = text(form, 'message', 5000);
  const fields: Record<string, string> = {};
  if (!Object.hasOwn(MESSAGE_TOPICS, topic)) fields.topic = 'Choose an option.';
  if (name.length < 2) fields.name = 'Enter your name.';
  if (!EMAIL.test(email)) fields.email = 'Enter an email address we can reply to.';
  if (message.length < 10) fields.message = 'Write a little more so that we can help.';
  if (Object.keys(fields).length) return { error: 'Please check the highlighted fields.', fields };

  const refused = await refuse(form, 'message', 5);
  if (refused) return refused;
  try {
    await createMessage({ topic, name, email, message });
    after(() => notifyOffice(`Website message: ${MESSAGE_TOPICS[topic]}`, [`From ${name} (${email})`, message]));
    return { ok: true, message: `Thank you, your message has been sent. We will reply to ${email}.` };
  } catch (err) {
    return failed(err);
  }
}

export async function subscribeAction(_prev: FormResult, form: FormData): Promise<FormResult> {
  const email = text(form, 'email', 254).toLowerCase();
  if (!EMAIL.test(email)) return { error: 'Enter a valid email address.', fields: { email: 'Enter a valid email address.' } };
  const refused = await refuse(form, 'subscribe', 5);
  if (refused) return refused;
  try {
    // The answer is the same for a new and an existing address, so the form does not reveal who is on the list.
    await addSubscriber(email);
    return { ok: true, message: 'You are on the list.' };
  } catch (err) {
    return failed(err);
  }
}
