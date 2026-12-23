import { NextResponse } from 'next/server';
import { getSessionMember } from '@/app/lib/server/auth';
import { insertMedia, listMedia, MAX_MEDIA_BYTES, sniffImageType } from '@/app/lib/server/media';
import { safeHref } from '@/app/lib/content';
import { forbidden, isSameOrigin, rateLimit, unauthorized } from '@/app/lib/server/security';

export const runtime = 'nodejs';

export async function GET() {
  const member = await getSessionMember();
  if (!member) return unauthorized();
  return NextResponse.json({ ok: true, items: await listMedia(60) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbidden();
  const member = await getSessionMember();
  if (!member) return unauthorized();
  if (!rateLimit(`upload:${member.id}`, 60, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: 'Too many uploads in the last hour. Try again later.' }, { status: 429 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: 'The upload could not be read.' }, { status: 400 });
  }
  const file = form.get('file');
  if (!(file instanceof File)) return NextResponse.json({ ok: false, error: 'Choose an image.' }, { status: 400 });
  if (file.size < 1 || file.size > MAX_MEDIA_BYTES) {
    return NextResponse.json({ ok: false, error: 'Images must be under 4 MB.' }, { status: 413 });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImageType(bytes);
  if (!type) return NextResponse.json({ ok: false, error: 'Only JPEG, PNG and WebP images are accepted.' }, { status: 415 });

  const width = Math.round(Number(form.get('width')));
  const height = Math.round(Number(form.get('height')));
  if (!(width > 0 && width <= 10000 && height > 0 && height <= 10000)) {
    return NextResponse.json({ ok: false, error: 'The image size could not be read.' }, { status: 400 });
  }
  const text = (k: string, max: number) => String(form.get(k) ?? '').trim().slice(0, max);
  const credit = text('credit', 200);
  const creditUrlRaw = text('creditUrl', 500);
  const creditUrl = creditUrlRaw ? safeHref(creditUrlRaw) : '';
  if (creditUrl === null) return NextResponse.json({ ok: false, error: 'The credit link must start with https://' }, { status: 400 });

  const item = await insertMedia({
    bytes,
    contentType: type,
    width,
    height,
    alt: text('alt', 300),
    credit,
    creditUrl: creditUrl ?? '',
    uploadedBy: member.id,
  });
  return NextResponse.json({ ok: true, item });
}
