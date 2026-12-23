import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { JoinBand, PageHead } from '@components/site/blocks';
import { getProgrammes } from '../lib/server/site-content';

export const revalidate = 300;
export const metadata: Metadata = { title: 'Programmes', description: 'Reforestation, biomedical waste, wetlands and mangroves, clean energy, agriculture and environmental education.' };

export default async function ProgrammesPage() {
  const programmes = await getProgrammes();
  return (
    <main id="content">
      <PageHead title="Our programmes" lead="From tree planting in Wajir to safe disposal of hospital waste in Nairobi County." />
      <ul className="wrap py-10 sm:py-16">
        {programmes.map(p => (
          <li key={p.slug} className="group relative grid gap-6 border-b border-line py-10 last:border-0 md:grid-cols-[1.5fr_1fr] md:items-center md:gap-14">
            <div>
              <h2 className="title-2 transition-colors group-hover:text-brand"><Link href={`/programmes/${p.slug}`} className="after:absolute after:inset-0">{p.name}</Link></h2>
              <p className="lead mt-4 max-w-[46ch]">{p.tagline}</p>
            </div>
            {p.image && <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-mist max-md:order-first"><Image src={p.image} alt={p.imageAlt} fill sizes="(min-width: 768px) 38vw, 100vw" className="object-cover" /></div>}
          </li>
        ))}
      </ul>
      <JoinBand />
    </main>
  );
}
