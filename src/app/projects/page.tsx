import type { Metadata } from 'next';
import { JoinBand, PageHead, ProjectCard } from '@components/site/blocks';
import { getProjects } from '../lib/server/site-content';

export const revalidate = 300;
export const metadata: Metadata = { title: 'Projects', description: 'Tree planting and seedball projects in Wajir and Siaya, with photos and results.' };

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <main id="content">
      <PageHead title="Projects" lead="Where we have worked, who took part and what was planted." />
      <section className="wrap py-14 sm:py-20">
        {projects.length ? <div className="grid gap-x-10 gap-y-14 sm:grid-cols-2">{projects.map(p => <ProjectCard key={p.slug} project={p} />)}</div>
          : <p className="lead">There are no projects to show yet.</p>}
      </section>
      <JoinBand />
    </main>
  );
}
