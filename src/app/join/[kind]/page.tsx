import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ApplicationForm from '@components/forms/ApplicationForm';
import { PageHead } from '@components/site/blocks';
import type { ApplicationKind } from '../../lib/forms';

const PAGES: Record<ApplicationKind, { title: string; lead: string; after: string }> = {
  volunteer: { title: 'Volunteer with us', lead: 'Tell us who you are and how to reach you. It is free.', after: 'We read every application ourselves. When we have, someone will write to you about the next step.' },
  partner: { title: 'Become a partner', lead: 'Tell us about your organisation and what you would like to do together.', after: 'We read every proposal and write back to the contact person you name here.' },
  organisation: { title: 'Register your organisation', lead: 'For companies, schools and community groups that want to take part.', after: 'We read every registration and write back to the contact person you name here.' },
};
type Props = { params: Promise<{ kind: string }> };
const isKind = (k: string): k is ApplicationKind => Object.hasOwn(PAGES, k);

export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(PAGES).map(kind => ({ kind })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params;
  return isKind(kind) ? { title: PAGES[kind].title, description: PAGES[kind].lead } : {};
}

export default async function JoinFormPage({ params }: Props) {
  const { kind } = await params;
  if (!isKind(kind)) notFound();
  const page = PAGES[kind];
  return (
    <main id="content">
      <PageHead title={page.title} lead={page.lead} back={{ href: '/join', label: 'All the ways to join' }} />
      <section className="wrap grid gap-12 py-12 sm:py-16 lg:grid-cols-[1.7fr_1fr] lg:gap-20">
        <div className="max-w-[46rem]"><ApplicationForm kind={kind} /></div>
        <aside className="self-start border-t border-ink/20 pt-6 lg:sticky lg:top-28">
          <h2 className="title-3">What happens next</h2>
          <p className="mt-3 leading-relaxed">{page.after}</p>
        </aside>
      </section>
    </main>
  );
}
