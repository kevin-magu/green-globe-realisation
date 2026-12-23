import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Gallery, PageHead, Paragraphs, ProjectCard, SectionHead } from '@components/site/blocks';
import { getProgrammes, getProjects } from '../../lib/server/site-content';
import { PROJECT_STATUS } from '../../lib/types';

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props['params']) => { const { slug } = await params; return (await getProjects()).find(p => p.slug === slug); };

export async function generateStaticParams() { return (await getProjects()).map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return p ? { title: p.title, description: p.summary, ...(p.images[0] && { openGraph: { images: [p.images[0].src] } }) } : {};
}

export default async function ProjectPage({ params }: Props) {
  const project = await find(params);
  if (!project) notFound();
  const programme = (await getProgrammes()).find(p => p.slug === project.programme);
  const others = (await getProjects()).filter(p => p.slug !== project.slug).slice(0, 2);
  const facts: [string, React.ReactNode][] = [
    ['Place', project.location],
    ['Status', PROJECT_STATUS[project.status]],
    ['Programme', programme && <Link href={`/programmes/${programme.slug}`} className="link">{programme.name}</Link>],
    ...project.stats.map((s): [string, React.ReactNode] => [s.label, s.value]),
  ];
  return (
    <main id="content">
      <PageHead title={project.title} lead={project.summary} back={{ href: '/projects', label: 'All projects' }} photo={project.images[0]} />
      <section className="wrap grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
        <Paragraphs text={project.body} className="max-w-[66ch]" />
        <dl className="self-start border-t border-ink/20">
          {facts.filter(([, v]) => v).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-b border-ink/20 py-4"><dt className="text-ink/80">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
          ))}
        </dl>
      </section>
      <Gallery photos={project.images.slice(1)} label="Photos" />
      {others.length > 0 && (
        <section className="border-t border-line"><div className="wrap py-14 sm:py-20">
          <SectionHead title="More projects" href="/projects" more="All projects" />
          <div className="grid gap-10 sm:grid-cols-2">{others.map(p => <ProjectCard key={p.slug} project={p} />)}</div>
        </div></section>
      )}
    </main>
  );
}
