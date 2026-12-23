import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { JoinBand, PageHead, Paragraphs, PostCard, ProjectCard, SectionHead } from '@components/site/blocks';
import { getPosts, getProgrammes, getProjects } from '../../lib/server/site-content';

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props['params']) => { const { slug } = await params; return (await getProgrammes()).find(p => p.slug === slug); };

export async function generateStaticParams() { return (await getProgrammes()).map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return p ? { title: p.name, description: p.tagline, ...(p.image && { openGraph: { images: [p.image] } }) } : {};
}

export default async function ProgrammePage({ params }: Props) {
  const programme = await find(params);
  if (!programme) notFound();
  const [projects, stories] = await Promise.all([
    getProjects().then(all => all.filter(p => p.programme === programme.slug)),
    getPosts('story').then(all => all.filter(p => p.programme === programme.slug)),
  ]);
  return (
    <main id="content">
      <PageHead title={programme.name} lead={programme.tagline} back={{ href: '/programmes', label: 'All programmes' }} photo={programme.image ? { src: programme.image, alt: programme.imageAlt } : null} />

      <section className="wrap grid gap-14 py-16 sm:py-20 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
        <Paragraphs text={programme.body} className="max-w-[66ch]" />
        {programme.objectives.length > 0 && (
          <div className="self-start rounded-lg bg-mist p-6 sm:p-8">
            <h2 className="title-3">What we aim to do</h2>
            <ol className="mt-5 list-decimal space-y-4 pl-5 leading-relaxed marker:font-semibold marker:text-brand">
              {programme.objectives.map(o => <li key={o} className="pl-2">{o}</li>)}
            </ol>
          </div>
        )}
      </section>

      {programme.slug === 'biomedical-waste' && (
        <section className="wrap pb-16 sm:pb-20">
          <Image src="/logos/global-green-healthy-hospitals.jpg" alt="Proud member of Global Green and Healthy Hospitals" width={1354} height={313} sizes="(min-width: 768px) 677px, 100vw" className="h-auto w-full max-w-[677px] rounded-lg" />
        </section>
      )}
      {projects.length > 0 && (
        <section className="wrap pb-16 sm:pb-24">
          <SectionHead title="Projects in this programme" />
          <div className="grid gap-10 sm:grid-cols-2">{projects.map(p => <ProjectCard key={p.slug} project={p} />)}</div>
        </section>
      )}
      {stories.length > 0 && (
        <section className="wrap pb-16 sm:pb-24">
          <SectionHead title="Stories" />
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">{stories.slice(0, 3).map(s => <PostCard key={s.slug} post={s} />)}</div>
        </section>
      )}
      <JoinBand />
    </main>
  );
}
