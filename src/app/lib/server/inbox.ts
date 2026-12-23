import { randomInt } from 'crypto';
import type { ApplicationKind, ApplicationStatus, MessageTopic } from '../forms';
import { db } from './db';

/** Applications, contact messages and newsletter sign-ups. */

const UUID = /^[0-9a-f-]{36}$/i;
// No 0, O, 1 or I, so a reference read out over the phone is not misheard.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newReference = () => `GGR-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')}`;

export interface Application {
  id: string; reference: string; kind: ApplicationKind; status: ApplicationStatus; name: string;
  organisation: string | null; email: string; phone: string | null; details: Record<string, string>;
  hasImage: boolean; handledBy: string | null; createdAt: Date;
}

const APPLICATION_COLUMNS = `a.id, a.reference, a.kind, a.status, a.name, a.organisation, a.email, a.phone, a.details,
  a.image is not null as "hasImage", m.display_name as "handledBy", a.created_at as "createdAt"`;

/** Returns the reference, or null when this email already has a live application of the same kind. */
export async function createApplication(a: {
  kind: ApplicationKind; name: string; organisation: string | null; email: string; phone: string | null;
  details: Record<string, string>; image: { bytes: Uint8Array; type: string } | null;
}): Promise<string | null> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const rows = await db().unsafe<{ reference: string }[]>(
      `insert into public.applications (reference, kind, name, organisation, email, phone, details, image, image_type)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9) on conflict do nothing returning reference`,
      [newReference(), a.kind, a.name, a.organisation, a.email, a.phone, db().json(a.details),
        a.image ? Buffer.from(a.image.bytes) : null, a.image?.type ?? null],
    );
    if (rows[0]) return rows[0].reference;
    const existing = await db().unsafe(
      `select 1 from public.applications where kind = $1 and email = $2 and status <> 'declined'`, [a.kind, a.email],
    );
    if (existing.length) return null;
  }
  throw new Error('Could not create a reference.');
}

export async function listApplications(status: ApplicationStatus): Promise<Application[]> {
  return [...(await db().unsafe<Application[]>(
    `select ${APPLICATION_COLUMNS} from public.applications a left join public.team_members m on m.id = a.handled_by
     where a.status = $1 order by a.created_at desc limit 300`, [status],
  ))];
}

/** Changes the status once. Returns the application only if this call changed it, so no email goes out twice. */
export async function decideApplication(id: string, status: 'approved' | 'declined', memberId: string) {
  if (!UUID.test(id)) return null;
  const rows = await db().unsafe<{ name: string; email: string; kind: ApplicationKind; reference: string }[]>(
    `update public.applications set status = $2, handled_by = $3, handled_at = now()
     where id = $1 and status = 'new' returning name, email, kind, reference`, [id, status, memberId],
  );
  return rows[0] ?? null;
}

export async function deleteApplication(id: string): Promise<void> {
  if (UUID.test(id)) await db().unsafe(`delete from public.applications where id = $1`, [id]);
}

export async function getApplicationImage(id: string): Promise<{ bytes: Buffer; type: string } | null> {
  if (!UUID.test(id)) return null;
  const rows = await db().unsafe<{ image: Buffer | null; image_type: string }[]>(
    `select image, image_type from public.applications where id = $1`, [id],
  );
  return rows[0]?.image ? { bytes: rows[0].image, type: rows[0].image_type } : null;
}

export interface Message {
  id: string; topic: MessageTopic; name: string; email: string; message: string; status: 'new' | 'answered';
  handledBy: string | null; createdAt: Date;
}

export async function createMessage(m: { topic: MessageTopic; name: string; email: string; message: string }): Promise<void> {
  await db().unsafe(`insert into public.messages (topic, name, email, message) values ($1, $2, $3, $4)`, [m.topic, m.name, m.email, m.message]);
}

export async function listMessages(status: 'new' | 'answered'): Promise<Message[]> {
  return [...(await db().unsafe<Message[]>(
    `select x.id, x.topic, x.name, x.email, x.message, x.status, m.display_name as "handledBy", x.created_at as "createdAt"
     from public.messages x left join public.team_members m on m.id = x.handled_by
     where x.status = $1 order by x.created_at desc limit 300`, [status],
  ))];
}

export async function setMessageStatus(id: string, status: 'new' | 'answered', memberId: string): Promise<void> {
  if (!UUID.test(id)) return;
  await db().unsafe(
    `update public.messages set status = $2, handled_by = case when $2 = 'new' then null else $3::uuid end,
       handled_at = case when $2 = 'new' then null else now() end where id = $1`, [id, status, memberId],
  );
}

export async function deleteMessage(id: string): Promise<void> {
  if (UUID.test(id)) await db().unsafe(`delete from public.messages where id = $1`, [id]);
}

export async function addSubscriber(email: string): Promise<void> {
  await db().unsafe(`insert into public.subscribers (email) values ($1) on conflict do nothing`, [email]);
}

export async function listSubscribers(): Promise<{ id: string; email: string; createdAt: Date }[]> {
  return [...(await db().unsafe<{ id: string; email: string; createdAt: Date }[]>(
    `select id, email, created_at as "createdAt" from public.subscribers order by created_at desc limit 5000`,
  ))];
}

export async function deleteSubscriber(id: string): Promise<void> {
  if (UUID.test(id)) await db().unsafe(`delete from public.subscribers where id = $1`, [id]);
}

export async function inboxCounts(): Promise<{ applications: number; messages: number; subscribers: number }> {
  const rows = await db().unsafe<{ applications: number; messages: number; subscribers: number }[]>(
    `select (select count(*) from public.applications where status = 'new')::int as applications,
            (select count(*) from public.messages where status = 'new')::int as messages,
            (select count(*) from public.subscribers)::int as subscribers`,
  );
  return rows[0];
}
