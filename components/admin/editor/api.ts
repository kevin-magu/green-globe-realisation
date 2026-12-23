/** Small fetch helpers for the editor. All calls are same-origin and send the session cookie. */
import type { MediaItem } from '@/app/lib/server/media';
import { resizeImage } from './resizeImage';

export type { MediaItem };

async function json<T>(res: Response): Promise<T> {
  let data: unknown = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (res.status === 401) throw new Error('Your session has ended. Sign in again in a new tab, then retry.');
  const d = data as { ok?: boolean; error?: string } | null;
  if (!res.ok || !d?.ok) throw new Error(d?.error || `Something went wrong (${res.status}).`);
  return data as T;
}

export async function uploadImage(file: File, meta: { alt: string; credit: string; creditUrl: string }): Promise<MediaItem> {
  const { blob, width, height } = await resizeImage(file);
  const form = new FormData();
  form.append('file', blob, 'photo.jpg');
  form.append('width', String(width));
  form.append('height', String(height));
  form.append('alt', meta.alt);
  form.append('credit', meta.credit);
  form.append('creditUrl', meta.creditUrl);
  const res = await fetch('/api/admin/media', { method: 'POST', body: form });
  return (await json<{ item: MediaItem }>(res)).item;
}

export async function listLibrary(): Promise<MediaItem[]> {
  const res = await fetch('/api/admin/media', { cache: 'no-store' });
  return (await json<{ items: MediaItem[] }>(res)).items;
}

export async function updateImageMeta(id: string, meta: { alt: string; credit: string; creditUrl: string }): Promise<MediaItem> {
  const res = await fetch(`/api/admin/media/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(meta),
  });
  return (await json<{ item: MediaItem }>(res)).item;
}
