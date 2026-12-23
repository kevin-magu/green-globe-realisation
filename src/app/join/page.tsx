import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@components/site/blocks';

export const metadata: Metadata = { title: 'Join us', description: 'Join Green Globe Realisation as a volunteer, a partner or an organisation. It is free.' };

const WAYS = [
  { href: '/join/volunteer', name: 'As a volunteer', text: 'For one person. Plant trees, help in a nursery, teach in a school or collect data. Training is included.', action: 'Sign up' },
  { href: '/join/organisation', name: 'As an organisation', text: 'For companies, schools and community groups whose staff or members want to take part together.', action: 'Register your organisation' },
  { href: '/join/partner', name: 'As a partner', text: 'For organisations that want to fund a project, run one with us, or share equipment and knowledge.', action: 'Apply' },
  { href: '/contact?topic=membership', name: 'As an executive', text: 'Executive members help decide what we do next. They join by invitation, so please write to us first.', action: 'Write to us' },
];

export default function JoinPage() {
  return (
    <main id="content">
      <PageHead title="Join us" lead="Volunteers, organisations and partners all join for free."
        photo={{ src: '/photos/nairobi-volunteers.jpg', alt: 'Volunteers in green shirts and caps stand among plants they are tending' }} />
      <ul className="wrap py-8 sm:py-14">
        {WAYS.map(w => (
          <li key={w.href} className="grid gap-4 border-b border-line py-9 last:border-0 md:grid-cols-[1fr_1.4fr_auto] md:items-center md:gap-12">
            <h2 className="title-3 sm:text-[1.75rem]">{w.name}</h2>
            <p className="max-w-[56ch] text-[1.0625rem] leading-relaxed">{w.text}</p>
            <Link href={w.href} className="btn btn-outline mt-2 md:mt-0 md:min-w-[15rem]">{w.action}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
