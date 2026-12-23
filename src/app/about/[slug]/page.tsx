import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHead, Paragraphs } from '@components/site/blocks';
import { getPeople } from '../../lib/server/site-content';

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props['params']) => { const { slug } = await params; return (await getPeople()).find(p => p.slug === slug); };

export async function generateStaticParams() { return (await getPeople()).map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return p ? { title: p.name, description: `${p.name}, ${p.role} at Green Globe Realisation.` } : {};
}

export default async function PersonPage({ params }: Props) {
  const person = await find(params);
  if (!person) notFound();
  const links = [['LinkedIn', person.linkedin], ['X', person.twitter]].filter(([, href]) => /^https:\/\//.test(href));
  return (
    <main id="content">
      <PageHead title={person.name} lead={person.role} back={{ href: '/about#team', label: 'Our team' }} photo={person.photo ? { src: person.photo, alt: person.name } : null} />
      <section className="wrap py-14 sm:py-20">
        <Paragraphs text={person.bio} className="max-w-[68ch]" />
        {links.length > 0 && <p className="mt-8 flex gap-6">{links.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="link py-1">{label}</a>)}</p>}
      </section>
    </main>
  );
}
