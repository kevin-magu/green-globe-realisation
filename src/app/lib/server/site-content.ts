import { cache } from 'react';
import seed from '../../data/content.json';
import type { Doc } from '../content';
import type { Person, Post, PostKind, Programme, Project } from '../types';
import { db, isDatabaseConfigured, resetDb, withTimeout } from './db';

/**
 * Published content for the public pages. With a database connected it comes
 * from there; without one, from data/content.json, so the site always builds.
 *
 * A failed query is tried once more on a new connection. If it
 * fails again while the site is running the error is passed on: Next.js
 * then keeps serving the last good copy of the page. During a build there is
 * no earlier copy, so the built-in content is used instead.
 */
async function load<T>(label: string, query: () => Promise<T>, builtIn: () => T): Promise<T> {
  if (!isDatabaseConfigured()) return builtIn();
  try {
    const used = db();
    return await withTimeout(query(), 3000, label).catch(async (err: Error) => {
      console.warn(`Reading ${label} again after: ${err.message}`);
      // Several queries can fail together. Only the first one replaces the connections.
      if (db() === used) resetDb();
      return withTimeout(query(), 6000, label);
    });
  } catch (err) {
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw err;
    console.error(`Could not read ${label} from the database, using the built-in content:`, (err as Error).message);
    return builtIn();
  }
}

export const toDoc = (paragraphs: string[]): Doc => ({
  type: 'doc',
  content: paragraphs.map(text => ({ type: 'paragraph', content: [{ type: 'text', text }] })),
});

export const getProgrammes = cache((): Promise<Programme[]> =>
  load('programmes', async () => [...(await db().unsafe<Programme[]>(
    `select slug, legacy_id as "legacyId", name, tagline, body, to_json(objectives) as objectives, image, image_alt as "imageAlt"
     from public.programmes order by position, name`,
  ))], () => seed.programmes as Programme[]));

/** Links for the menu. The built-in list stands in if the database cannot be reached, so a page never fails over its menu. */
export async function getProgrammeLinks(): Promise<{ href: string; label: string }[]> {
  const programmes = await getProgrammes().catch(() => seed.programmes);
  return programmes.map(p => ({ href: `/programmes/${p.slug}`, label: p.name }));
}

export const getProjects = cache((): Promise<Project[]> =>
  load('projects', async () => [...(await db().unsafe<Project[]>(
    `select slug, legacy_id as "legacyId", programme, title, status, location, summary, body, stats, images, featured
     from public.projects order by position, created_at desc`,
  ))], () => seed.projects as Project[]));

export const getPosts = cache((kind: PostKind): Promise<Post[]> =>
  load(kind === 'news' ? 'news' : 'stories', async () => {
    const rows = await db().unsafe<(Omit<Post, 'publishedAt'> & { publishedAt: Date })[]>(
      `select kind, slug, legacy_id as "legacyId", programme, title, dek, location, body, cover, gallery,
              published_at as "publishedAt"
       from public.posts
       where kind = $1 and status = 'published' and published_at <= now()
       order by published_at desc`,
      [kind],
    );
    return rows.map(r => ({ ...r, publishedAt: r.publishedAt.toISOString() }));
  }, () => seed.posts
    .filter(p => p.kind === kind)
    .map(({ paragraphs, ...p }) => ({ ...p, body: toDoc(paragraphs) }) as Post)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))));

export const getPeople = cache((): Promise<Person[]> =>
  load('people', async () => [...(await db().unsafe<Person[]>(
    `select slug, name, role, bio, photo, linkedin, twitter from public.people order by position, name`,
  ))], () => seed.people as Person[]));
