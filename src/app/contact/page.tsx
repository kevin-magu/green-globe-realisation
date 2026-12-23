import type { Metadata } from 'next';
import ContactForm from '@components/forms/ContactForm';
import { PageHead } from '@components/site/blocks';
import { MESSAGE_TOPICS, type MessageTopic } from '../lib/forms';
import { CONTACT } from '../lib/site';

export const metadata: Metadata = { title: 'Contact', description: 'Write to, call or visit Green Globe Realisation in Kileleshwa, Nairobi.' };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const { topic } = await searchParams;
  const known = typeof topic === 'string' && Object.hasOwn(MESSAGE_TOPICS, topic) ? (topic as MessageTopic) : undefined;
  return (
    <main id="content">
      <PageHead title="Contact us" lead="Ask a question, offer to help or arrange a visit." />
      <section className="wrap grid gap-14 py-12 sm:py-16 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
        <div className="max-w-[46rem]">
          <h2 className="title-2 mb-7">Send a message</h2>
          <ContactForm topic={known} />
        </div>
        <address className="self-start not-italic lg:sticky lg:top-28">
          <dl className="border-t border-ink/20">
            <div className="border-b border-ink/20 py-5"><dt className="text-ink/80">Email</dt><dd className="mt-1 text-[1.125rem]"><a href={`mailto:${CONTACT.email}`} className="link break-all">{CONTACT.email}</a></dd></div>
            <div className="border-b border-ink/20 py-5"><dt className="text-ink/80">Phone</dt><dd className="mt-1 text-[1.125rem]"><a href={CONTACT.phoneHref} className="link">{CONTACT.phone}</a></dd></div>
            <div className="border-b border-ink/20 py-5">
              <dt className="text-ink/80">Office</dt>
              <dd className="mt-1 text-[1.125rem]">{CONTACT.address}<br /><a href={CONTACT.mapHref} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-block text-base">Open in Google Maps</a></dd>
            </div>
          </dl>
        </address>
      </section>
    </main>
  );
}
