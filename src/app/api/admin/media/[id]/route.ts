import { NextResponse } from 'next/server';
import { getSessionMember } from '@/app/lib/server/auth';
import { updateMediaMeta } from '@/app/lib/server/media';
import { safeHref } from '@/app/lib/content';
import { forbidden, isSameOrigin, readJson, unauthorized } from '@/app/lib/server/security';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(req)) return forbidden();
  const member = await getSessionMember();
  if (!member) return unauthorized();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false, error: 'Unknown image.' }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = (await readJson(req, 4000)) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Bad request.' }, { status: 400 });
  }
  const s = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const rawUrl = s(body.creditUrl, 500);
  const creditUrl = rawUrl ? safeHref(rawUrl) : '';
  if (creditUrl === null) return NextResponse.json({ ok: false, error: 'The credit link must start with https://' }, { status: 400 });

  const item = await updateMediaMeta(id, { alt: s(body.alt, 300), credit: s(body.credit, 200), creditUrl: creditUrl ?? '' });
  if (!item) return NextResponse.json({ ok: false, error: 'Unknown image.' }, { status: 404 });
  return NextResponse.json({ ok: true, item });
}
