#!/usr/bin/env node
/**
 * Loads src/app/data/content.json into the database:
 *
 *   npm run db:seed          (reads DATABASE_URL from .env.local)
 *
 * Rows that already exist are left alone, so running it twice is safe and it
 * never overwrites an edit made in the admin area.
 */
import { readFileSync } from 'node:fs';
import postgres from 'postgres';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set in .env.local');
  process.exit(1);
}
const content = JSON.parse(readFileSync(new URL('../src/app/data/content.json', import.meta.url), 'utf8'));
const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
const sql = postgres(url, { ssl: local ? false : 'require', prepare: false, max: 1 });
const toDoc = paragraphs => ({
  type: 'doc',
  content: paragraphs.map(text => ({ type: 'paragraph', content: [{ type: 'text', text }] })),
});

try {
  const n = { programmes: 0, projects: 0, posts: 0, people: 0 };
  for (const [i, p] of content.programmes.entries()) {
    n.programmes += (await sql`
      insert into public.programmes (slug, legacy_id, name, tagline, body, objectives, image, image_alt, position)
      values (${p.slug}, ${p.legacyId}, ${p.name}, ${p.tagline}, ${p.body}, ${p.objectives}, ${p.image}, ${p.imageAlt}, ${i})
      on conflict do nothing`).count;
  }
  for (const [i, p] of content.projects.entries()) {
    n.projects += (await sql`
      insert into public.projects (slug, legacy_id, programme, title, status, location, summary, body, stats, images, featured, position)
      values (${p.slug}, ${p.legacyId}, ${p.programme}, ${p.title}, ${p.status}, ${p.location}, ${p.summary}, ${p.body},
              ${sql.json(p.stats)}, ${sql.json(p.images)}, ${p.featured}, ${i})
      on conflict do nothing`).count;
  }
  for (const p of content.posts) {
    n.posts += (await sql`
      insert into public.posts (kind, slug, legacy_id, programme, title, dek, location, body, cover, gallery, status, published_at)
      values (${p.kind}, ${p.slug}, ${p.legacyId}, ${p.programme}, ${p.title}, ${p.dek}, ${p.location},
              ${sql.json(toDoc(p.paragraphs))}, ${sql.json(p.cover)}, ${sql.json(p.gallery)}, 'published', ${p.publishedAt})
      on conflict do nothing`).count;
  }
  for (const [i, p] of content.people.entries()) {
    n.people += (await sql`
      insert into public.people (slug, name, role, bio, photo, linkedin, twitter, position)
      values (${p.slug}, ${p.name}, ${p.role}, ${p.bio}, ${p.photo}, ${p.linkedin}, ${p.twitter}, ${i})
      on conflict do nothing`).count;
  }
  console.log('Added:', Object.entries(n).map(([k, v]) => `${v} ${k}`).join(', '));
} catch (err) {
  console.error('Could not load the content:', err.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
