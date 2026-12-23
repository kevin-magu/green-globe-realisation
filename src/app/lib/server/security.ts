import { NextResponse } from 'next/server';

/**
 * Request checks shared by the API routes.
 */

/**
 * Cross-site request forgery guard for state-changing admin requests: the
 * browser's Origin (or, failing that, Referer) must be this site. Combined
 * with SameSite=Lax session cookies, a page on another site cannot act as a
 * signed-in editor.
 */
export function isSameOrigin(req: Request): boolean {
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!host) return false;
  const source = req.headers.get('origin') ?? req.headers.get('referer');
  if (!source) return false;
  try {
    return new URL(source).host === host;
  } catch {
    return false;
  }
}

export function forbidden(message = 'Not allowed.') {
  return NextResponse.json({ ok: false, error: message }, { status: 403 });
}

export function unauthorized() {
  return NextResponse.json({ ok: false, error: 'Your session has ended. Sign in again.' }, { status: 401 });
}

/**
 * Best-effort fixed-window rate limit, per server instance. It blunts floods
 * and scripted abuse of public endpoints; sign-in throttling, which must hold
 * across instances, is kept in the database instead.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 20000) {
    for (const [k, b] of buckets) if (b.resetAt < now) buckets.delete(k);
  }
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

/** Client address as reported by Vercel's edge. Used only as a rate-limit key, never stored. */
export function clientKey(req: Request): string {
  return (
    req.headers.get('x-real-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  );
}

const BOT_UA = /bot|crawl|spider|slurp|scrape|curl|wget|python|httpclient|java\/|go-http|okhttp|axios|node-fetch|headless|phantom|puppeteer|playwright|selenium|lighthouse|monitor|preview|facebookexternalhit|embedly/i;

export function looksLikeBot(userAgent: string | null): boolean {
  return !userAgent || userAgent.length < 20 || BOT_UA.test(userAgent);
}

/** Reads a JSON body with a hard size cap, so oversized requests are refused early. */
export async function readJson(req: Request, maxBytes: number): Promise<unknown> {
  const length = Number(req.headers.get('content-length') ?? 0);
  if (length > maxBytes) throw new Error('too large');
  const text = await req.text();
  if (text.length > maxBytes) throw new Error('too large');
  return JSON.parse(text);
}
