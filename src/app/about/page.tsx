import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { JoinBand, PageHead, Paragraphs } from '@components/site/blocks';
import { getPeople } from '../lib/server/site-content';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'About us',
  description: 'Green Globe Realisation started in 2021 in North Eastern Kenya. Read what we do, what we believe and who leads the work.',
};

const VALUES = [
  ['Communities come first', 'The people who live on the land look after it. We train them and plan the work with them.'],
  ['Made to last', 'We choose work that helps the environment and local incomes over the long term.'],
  ['Based on evidence', 'We study a place before we plant there, and we listen to what local people already know about it.'],
  ['Done with others', 'We work with communities, government agencies and other organisations.'],
];

export default async function AboutPage() {
  const people = await getPeople();
  return (
    <main id="content">
      <PageHead title="We started small, in North Eastern Kenya"
        lead="Green Globe Realisation was founded in 2021 as a community initiative. It now runs six programmes."
        photo={{ src: '/photos/wajir-air-base-planting-2.jpg', alt: 'Two people firm the soil around a small acacia seedling in Wajir' }} />

      <section className="wrap grid gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="title-2">Our mission</h2>
          <Paragraphs className="mt-5" text="We protect the environment in North Eastern Kenya and in the other parts of the country where we work. We look for solutions that last, that protect plants, animals and natural resources, and that local communities can carry on themselves." />
        </div>
        <div>
          <h2 className="title-2">Our vision</h2>
          <Paragraphs className="mt-5" text="We want to see arid areas thrive. That means healthy land, better incomes and a good life for the people who live on it." />
        </div>
      </section>

      <section className="bg-mist">
        <div className="wrap grid gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 className="title-2">What we believe</h2>
          <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {VALUES.map(([name, text]) => (
              <div key={name}><dt className="title-3 font-semibold tracking-display">{name}</dt><dd className="mt-2 text-[1.0625rem] leading-relaxed">{text}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      {people.length > 0 && (
        <section id="team" className="wrap py-16 sm:py-24">
          <h2 className="title-2">Our team</h2>
          <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {people.map(p => (
              <li key={p.slug} className="group relative border-t border-ink/20 pt-6">
                {p.photo && <div className="relative mb-5 aspect-[4/5] overflow-hidden rounded-lg bg-mist"><Image src={p.photo} alt={p.name} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" /></div>}
                <h3 className="title-3"><Link href={`/about/${p.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{p.name}</Link></h3>
                <p className="mt-1 text-ink/80">{p.role}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="relative aspect-[3/2] w-full sm:aspect-[21/9]">
        <Image src="/photos/world-environment-day-students-2.jpg" alt="Students in Green Globe Realisation shirts hold seedlings in front of a World Environment Day banner dated 5 June 2024" fill sizes="100vw" className="object-cover object-[50%_60%]" />
      </div>
      <JoinBand />
    </main>
  );
}
