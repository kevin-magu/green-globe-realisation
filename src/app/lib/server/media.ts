import { db } from './db';
const mediaUrl = (id: string) => `/api/media/${id}`;

export const MAX_MEDIA_BYTES = 4 * 1024 * 1024;
export const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type MediaType = (typeof MEDIA_TYPES)[number];

export interface MediaItem {
  id: string;
  url: string;
  alt: string;
  credit: string;
  creditUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
  createdAt: string;
}

interface Row {
  id: string;
  alt: string;
  credit: string;
  credit_url: string;
  width: number;
  height: number;
  size_bytes: number;
  created_at: Date;
}

function toItem(r: Row): MediaItem {
  return {
    id: r.id,
    url: mediaUrl(r.id),
    alt: r.alt,
    credit: r.credit,
    creditUrl: r.credit_url,
    width: r.width,
    height: r.height,
    sizeBytes: r.size_bytes,
    createdAt: r.created_at.toISOString(),
  };
}

/** Check the real file type from its first bytes, not from what the browser claims. */
export function sniffImageType(bytes: Uint8Array): MediaType | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return 'image/webp';
  return null;
}

export async function insertMedia(input: {
  bytes: Uint8Array;
  contentType: MediaType;
  width: number;
  height: number;
  alt: string;
  credit: string;
  creditUrl: string;
  uploadedBy: string;
}): Promise<MediaItem> {
  const rows = await db().unsafe<Row[]>(
    `insert into public.media (content_type, bytes, size_bytes, width, height, alt, credit, credit_url, uploaded_by)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     returning id, alt, credit, credit_url, width, height, size_bytes, created_at`,
    [
      input.contentType,
      Buffer.from(input.bytes),
      input.bytes.byteLength,
      input.width,
      input.height,
      input.alt,
      input.credit,
      input.creditUrl,
      input.uploadedBy,
    ],
  );
  return toItem(rows[0]);
}

export async function updateMediaMeta(
  id: string,
  input: { alt: string; credit: string; creditUrl: string },
): Promise<MediaItem | null> {
  const rows = await db().unsafe<Row[]>(
    `update public.media set alt = $2, credit = $3, credit_url = $4 where id = $1
     returning id, alt, credit, credit_url, width, height, size_bytes, created_at`,
    [id, input.alt, input.credit, input.creditUrl],
  );
  return rows[0] ? toItem(rows[0]) : null;
}

export async function listMedia(limit = 60): Promise<MediaItem[]> {
  const rows = await db().unsafe<Row[]>(
    `select id, alt, credit, credit_url, width, height, size_bytes, created_at
     from public.media order by created_at desc limit $1`,
    [limit],
  );
  return rows.map(toItem);
}

export async function getMediaBytes(id: string): Promise<{ bytes: Buffer; contentType: string } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await db().unsafe<{ bytes: Buffer; content_type: string }[]>(
    `select bytes, content_type from public.media where id = $1`,
    [id],
  );
  return rows[0] ? { bytes: rows[0].bytes, contentType: rows[0].content_type } : null;
}
