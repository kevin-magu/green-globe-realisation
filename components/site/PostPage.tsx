import Link from 'next/link';
import type { Post } from '@/app/lib/types';
import { formatDate } from '@/app/lib/site';
import ArticleBody from './ArticleBody';
import { Gallery, PageHead, PostCard, SectionHead } from './blocks';

/** One story or news item. */
export default function PostPage({ post, more, programme }: { post: Post; more: Post[]; programme?: { slug: string; name: string } }) {
  const list = post.kind === 'story' ? { href: '/stories', label: 'All stories' } : { href: '/news', label: 'All news' };
  return (
    <main id="content">
      <PageHead title={post.title} lead={post.dek} photo={post.cover} back={list}>
        <p className="mt-6 text-white/80">{[post.location, formatDate(post.publishedAt)].filter(Boolean).join(', ')}</p>
      </PageHead>
      <section className="wrap py-10 sm:py-16">
        <div className="max-w-[42rem]">
          <ArticleBody doc={post.body} />
          {programme && <p className="mt-10 border-t border-line pt-6">Part of our <Link href={`/programmes/${programme.slug}`} className="link">{programme.name.toLowerCase()}</Link> programme.</p>}
        </div>
      </section>
      <Gallery photos={post.gallery} label="Photos" />
      {more.length > 0 && (
        <section className="border-t border-line"><div className="wrap py-14 sm:py-20">
          <SectionHead title={post.kind === 'story' ? 'More stories' : 'More news'} href={list.href} more={list.label} />
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">{more.map(p => <PostCard key={p.slug} post={p} />)}</div>
        </div></section>
      )}
    </main>
  );
}
