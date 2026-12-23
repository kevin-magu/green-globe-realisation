import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PostPage from '@components/site/PostPage';
import { getPosts, getProgrammes } from '../../lib/server/site-content';

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() { return (await getPosts('story')).map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getPosts('story')).find(x => x.slug === slug);
  return p ? { title: p.title, description: p.dek, openGraph: { type: 'article', publishedTime: p.publishedAt, ...(p.cover && { images: [p.cover.src] }) } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [posts, programmes] = await Promise.all([getPosts('story'), getProgrammes()]);
  const post = posts.find(p => p.slug === slug);
  if (!post) notFound();
  return <PostPage post={post} more={posts.filter(p => p.slug !== slug).slice(0, 3)} programme={programmes.find(p => p.slug === post.programme)} />;
}
