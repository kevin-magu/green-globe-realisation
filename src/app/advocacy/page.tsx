import type { Metadata } from 'next';
import Link from 'next/link';
import { JoinBand, PageHead } from '@components/site/blocks';

export const metadata: Metadata = { title: 'Advocacy', description: 'What Green Globe Realisation asks schools, hospitals and local government to change.' };

const ASKS = [
  { title: 'Health facilities that follow the waste rules', text: 'Kenya has had an environmental management law since 1999. We help hospitals and clinics understand what it asks of them, and we train their staff to separate and dispose of waste safely.', href: '/programmes/biomedical-waste', link: 'Biomedical waste programme' },
  { title: 'Environmental lessons in every school', text: 'We want environmental education built into schools, youth programmes and the work of local government. Our workshops and nature clubs show how it can be taught.', href: '/programmes/environmental-education', link: 'Education programme' },
  { title: 'Protection for the Lorian Swamp and the mangroves', text: 'Both have been degraded. We teach the people who live beside them how to restore them and make sure they are part of the work.', href: '/programmes/wetlands-and-mangroves', link: 'Wetlands programme' },
];

export default function AdvocacyPage() {
  return (
    <main id="content">
      <PageHead title="What we ask for" lead="Besides planting, we talk to the institutions that can change how land and waste are managed."
        photo={{ src: '/photos/sabunley-planting-3.jpg', alt: 'Guests gather around a newly planted tree at Sabunley Secondary School' }} />
      <section className="wrap py-8 sm:py-14">
        {ASKS.map(a => (
          <div key={a.href} className="grid gap-4 border-b border-line py-10 last:border-0 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <h2 className="title-2 max-w-[18ch]">{a.title}</h2>
            <div>
              <p className="lead max-w-[56ch]">{a.text}</p>
              <p className="mt-5"><Link href={a.href} className="link inline-block py-1">{a.link}</Link></p>
            </div>
          </div>
        ))}
      </section>
      <JoinBand />
    </main>
  );
}
