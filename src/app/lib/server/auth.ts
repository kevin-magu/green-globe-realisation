import { redirect } from 'next/navigation';
import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { getMemberById, ROLE_RANK, verifyCredentials } from './team';
import type { TeamMember, TeamRole } from './team';

/**
 * Admin sessions: an HMAC-signed, httpOnly cookie carrying the member id and
 * an expiry. Each request re-reads the member, so a deactivated account or a
 * role change applies on the next page load.
 */

const COOKIE_NAME = 'ggr_admin';
const SESSION_HOURS = 12;

function secret(): string {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 32) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET is missing or shorter than 32 characters. Admin sign-in is disabled.');
  }
  return 'ggr-dev-secret-not-for-production-use';
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('hex');
}

interface SessionPayload {
  u: string;
  e: number;
}

function createToken(member: TeamMember): string {
  const payload: SessionPayload = { u: member.id, e: Date.now() + SESSION_HOURS * 3600 * 1000 };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${encoded}.${sign(encoded)}`;
}

function parseToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [encoded, signature] = token.split('.');
  if (!encoded || !signature) return null;
  const a = Buffer.from(signature);
  const b = Buffer.from(sign(encoded));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (typeof payload.u !== 'string' || typeof payload.e !== 'number' || payload.e < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function signIn(email: string, password: string): Promise<TeamMember | null> {
  const member = await verifyCredentials(email, password);
  if (!member) return null;
  const store = await cookies();
  store.set(COOKIE_NAME, createToken(member), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  });
  return member;
}

export async function signOut(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

/** The signed-in, active team member, or null. Memoised per request. */
export const getSessionMember = cache(async (): Promise<TeamMember | null> => {
  const store = await cookies();
  const session = parseToken(store.get(COOKIE_NAME)?.value);
  if (!session) return null;
  const member = await getMemberById(session.u);
  return member && member.active ? member : null;
});

/**
 * For admin pages: the signed-in member, or a redirect to the sign-in page.
 * Every page calls this itself, because Next.js renders a page in parallel
 * with its layout, so the layout's check alone does not protect it.
 */
export async function requireMember(): Promise<TeamMember> {
  const member = await getSessionMember();
  if (!member) redirect('/admin');
  return member;
}

export async function requireRole(minimum: TeamRole): Promise<TeamMember | null> {
  const member = await getSessionMember();
  if (!member) return null;
  return ROLE_RANK[member.role] >= ROLE_RANK[minimum] ? member : null;
}

export function hasRole(member: TeamMember, minimum: TeamRole): boolean {
  return ROLE_RANK[member.role] >= ROLE_RANK[minimum];
}
