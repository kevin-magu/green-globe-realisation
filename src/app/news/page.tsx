import type { Metadata } from 'next';
import { JoinBand, MoreLink, PageHead, PostCard } from '@components/site/blocks';
import { getPosts } from '../lib/server/site-content';

export const revalidate = 300;
export const metadata: Metadata = { title: 'News', description: 'Announcements from Green Globe Realisation.' };

export default async function NewsPage() {
  const news = await getPosts('news');
  return (
    <main id="content">
      <PageHead title="News" lead="Announcements and dates from Green Globe Realisation." />
      <section className="wrap py-14 sm:py-20">
        {news.length ? <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{news.map(s => <PostCard key={s.slug} post={s} />)}</div> : (
          <div className="max-w-[60ch]">
            <p className="lead">We have not posted any news here yet. Leave your email address at the bottom of the page and we will write to you when we do.</p>
            <p className="mt-6"><MoreLink href="/stories">Read our stories</MoreLink></p>
          </div>
        )}
      </section>
      <JoinBand />
    </main>
  );
}
