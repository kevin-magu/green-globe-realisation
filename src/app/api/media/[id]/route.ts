import { getMediaBytes } from '@/app/lib/server/media';
import { isDatabaseConfigured } from '@/app/lib/server/db';

/**
 * Serves an uploaded image. Ids are random UUIDs and files never change, so
 * browsers and Vercel's CDN may keep them for a year. The file is sent with
 * a locked-down policy so it can only ever be treated as an image.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isDatabaseConfigured()) return new Response('Not found', { status: 404 });
  const media = await getMediaBytes(id);
  if (!media) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'public, max-age=60' } });
  return new Response(new Uint8Array(media.bytes), {
    headers: {
      'Content-Type': media.contentType,
      'Content-Length': String(media.bytes.byteLength),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Disposition': 'inline',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Cross-Origin-Resource-Policy': 'same-site',
    },
  });
}
