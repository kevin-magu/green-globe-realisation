import { hasRole, getSessionMember } from '@/app/lib/server/auth';
import { getApplicationImage } from '@/app/lib/server/inbox';

/** The photo or logo sent with an application. Only signed-in editors and owners can open it. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const member = await getSessionMember();
  if (!member || !hasRole(member, 'editor')) return new Response('Not found', { status: 404 });
  const image = await getApplicationImage((await params).id);
  if (!image) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(image.bytes), {
    headers: { 'Content-Type': image.type, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" },
  });
}
