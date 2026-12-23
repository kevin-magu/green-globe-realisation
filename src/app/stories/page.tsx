import type { Metadata } from 'next';
import { JoinBand, PageHead, PostCard } from '@components/site/blocks';
import { getPosts } from '../lib/server/site-content';

export const revalidate = 300;
export const metadata: Metadata = { title: 'Stories', description: 'The people behind the planting in Wajir and Siaya.' };

export default async function StoriesPage() {
  const stories = await getPosts('story');
  return (
    <main id="content">
      <PageHead title="Stories from the field" lead="The people behind the planting in Wajir and Siaya." />
      <section className="wrap py-14 sm:py-20">
        {stories.length ? <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{stories.map(s => <PostCard key={s.slug} post={s} />)}</div>
          : <p className="lead">There are no stories to show yet.</p>}
      </section>
      <JoinBand />
    </main>
  );
}
