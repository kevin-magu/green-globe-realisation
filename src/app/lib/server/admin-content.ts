import type { Doc } from '../content';
import type { Person, Photo, PostKind, Programme, Project } from '../types';
import { db } from './db';

/** Reads and writes used only by the admin area. */

const UUID = /^[0-9a-f-]{36}$/i;

export interface AdminPost {
  id: string; kind: PostKind; slug: string; title: string; dek: string; location: string; programme: string | null;
  body: Doc; cover: Photo | null; gallery: Photo[]; status: 'draft' | 'published'; publishedAt: Date | null; updatedAt: Date;
  authorId: string | null; author: string | null;
}

const POST = `p.id, p.kind, p.slug, p.title, p.dek, p.location, p.programme, p.body, p.cover, p.gallery, p.status,
  p.published_at as "publishedAt", p.updated_at as "updatedAt", p.author_id as "authorId", m.display_name as author`;

export async function listPosts(): Promise<AdminPost[]> {
  return [...(await db().unsafe<AdminPost[]>(
    `select ${POST} from public.posts p left join public.team_members m on m.id = p.author_id
     order by (p.status = 'draft') desc, coalesce(p.published_at, p.updated_at) desc limit 500`))];
}

export async function getPost(id: string): Promise<AdminPost | null> {
  if (!UUID.test(id)) return null;
  const rows = await db().unsafe<AdminPost[]>(
    `select ${POST} from public.posts p left join public.team_members m on m.id = p.author_id where p.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function createPost(kind: PostKind, authorId: string): Promise<string> {
  const rows = await db().unsafe<{ id: string }[]>(
    `insert into public.posts (kind, slug, author_id) values ($1, 'draft-' || substr(gen_random_uuid()::text, 1, 8), $2) returning id`, [kind, authorId]);
  return rows[0].id;
}

export async function savePost(id: string, p: {
  kind: PostKind; slug: string; title: string; dek: string; location: string; programme: string | null; body: Doc;
  cover: Photo | null; gallery: Photo[]; published: boolean;
}): Promise<void> {
  const sql = db();
  await sql.unsafe(
    `update public.posts set kind = $2, slug = $3, title = $4, dek = $5, location = $6, programme = $7, body = $8, cover = $9,
       gallery = $10, status = $11, published_at = case when $11 = 'published' then coalesce(published_at, now()) else published_at end,
       updated_at = now() where id = $1`,
    [id, p.kind, p.slug, p.title, p.dek, p.location, p.programme, sql.json(p.body as never), p.cover ? sql.json(p.cover as never) : null,
      sql.json(p.gallery as never), p.published ? 'published' : 'draft']);
}

export async function deletePost(id: string): Promise<void> {
  if (UUID.test(id)) await db().unsafe(`delete from public.posts where id = $1`, [id]);
}

/** A free address for a new or renamed item: "greening-wajir", then "greening-wajir-2". */
export async function freeSlug(table: 'programmes' | 'projects' | 'posts' | 'people', wanted: string, current: string | null): Promise<string> {
  const rows = await db().unsafe<{ slug: string }[]>(`select slug from public.${table} where slug = $1 or slug like $1 || '-%'`, [wanted]);
  const taken = new Set(rows.map(r => r.slug).filter(s => s !== current));
  if (!taken.has(wanted)) return wanted;
  let n = 2;
  while (taken.has(`${wanted}-${n}`)) n += 1;
  return `${wanted}-${n}`;
}

export async function saveProject(original: string | null, p: Omit<Project, 'legacyId'>): Promise<void> {
  const sql = db();
  const values = [p.slug, p.programme, p.title, p.status, p.location, p.summary, p.body, sql.json(p.stats as never), sql.json(p.images as never), p.featured];
  if (original) {
    await sql.unsafe(
      `update public.projects set slug = $1, programme = $2, title = $3, status = $4, location = $5, summary = $6, body = $7,
         stats = $8, images = $9, featured = $10, updated_at = now() where slug = $11`, [...values, original]);
  } else {
    // New projects go to the top of the list.
    await sql.unsafe(
      `insert into public.projects (slug, programme, title, status, location, summary, body, stats, images, featured, position)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, coalesce((select min(position) from public.projects), 1) - 1)`, values);
  }
}

export async function deleteProject(slug: string): Promise<void> {
  await db().unsafe(`delete from public.projects where slug = $1`, [slug]);
}

export async function saveProgramme(original: string | null, p: Omit<Programme, 'legacyId'>): Promise<void> {
  const values = [p.slug, p.name, p.tagline, p.body, JSON.stringify(p.objectives), p.image, p.imageAlt];
  if (original) {
    await db().unsafe(
      `update public.programmes set name = $2, tagline = $3, body = $4, objectives = array(select json_array_elements_text($5::text::json)), image = $6, image_alt = $7, updated_at = now() where slug = $1`, values);
  } else {
    await db().unsafe(
      `insert into public.programmes (slug, name, tagline, body, objectives, image, image_alt, position)
       values ($1, $2, $3, $4, array(select json_array_elements_text($5::text::json)), $6, $7, coalesce((select max(position) from public.programmes), 0) + 1)`, values);
  }
}

export async function savePerson(original: string | null, p: Person): Promise<void> {
  const values = [p.slug, p.name, p.role, p.bio, p.photo, p.linkedin, p.twitter];
  if (original) {
    await db().unsafe(
      `update public.people set slug = $1, name = $2, role = $3, bio = $4, photo = $5, linkedin = $6, twitter = $7, updated_at = now() where slug = $8`,
      [...values, original]);
  } else {
    await db().unsafe(
      `insert into public.people (slug, name, role, bio, photo, linkedin, twitter, position)
       values ($1, $2, $3, $4, $5, $6, $7, coalesce((select max(position) from public.people), 0) + 1)`, values);
  }
}

export async function deletePerson(slug: string): Promise<void> {
  await db().unsafe(`delete from public.people where slug = $1`, [slug]);
}
