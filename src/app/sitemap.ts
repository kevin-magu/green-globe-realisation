import type { MetadataRoute } from 'next';
import { siteUrl } from './lib/site';
import { getPeople, getPosts, getProgrammes, getProjects } from './lib/server/site-content';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [programmes, projects, stories, news, people] = await Promise.all([getProgrammes(), getProjects(), getPosts('story'), getPosts('news'), getPeople()]);
  return [
    '', '/about', '/programmes', '/projects', '/stories', '/news', '/partners', '/advocacy', '/join', '/join/volunteer', '/join/partner',
    '/join/organisation', '/donate', '/contact', '/privacy', '/terms',
    ...programmes.map(p => `/programmes/${p.slug}`), ...projects.map(p => `/projects/${p.slug}`), ...stories.map(p => `/stories/${p.slug}`),
    ...news.map(p => `/news/${p.slug}`), ...people.map(p => `/about/${p.slug}`),
  ].map(path => ({ url: `${siteUrl()}${path}` }));
}
