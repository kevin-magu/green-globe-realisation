import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@components/site/blocks';
import { CONTACT } from '../lib/site';

export const metadata: Metadata = { title: 'Donate', description: 'What a donation to Green Globe Realisation pays for, and how to give.' };

export default function DonatePage() {
  return (
    <main id="content">
      <PageHead title="Donate" lead="Your money goes to trees, wildlife monitoring and training."
        photo={{ src: '/photos/siaya-watering-can.jpg', alt: 'A seedling is watered in red soil in Siaya' }} />
      <section className="wrap grid gap-14 py-14 sm:py-20 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="title-2">What it pays for</h2>
          <dl className="mt-6 border-t border-ink/20">
            {[['$25', 'plants five native trees'], ['$50', 'supports wildlife monitoring'], ['$100', 'trains a conservation educator']].map(([amount, what]) => (
              <div key={amount} className="flex items-baseline gap-6 border-b border-ink/20 py-5">
                <dt className="w-20 shrink-0 text-[1.75rem] font-semibold tracking-display text-brand">{amount}</dt><dd className="text-[1.125rem]">{what}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="title-2">How to give</h2>
          <p className="mt-6 text-[1.0625rem] leading-[1.7] sm:text-[1.125rem]">We cannot take payments on this website yet. Send us a message or call, say how much you would like to give, and we will send you the payment details.</p>
          <p className="mt-4 text-[1.0625rem] leading-[1.7] sm:text-[1.125rem]">Only trust payment details that come from {CONTACT.email} or from our phone number, {CONTACT.phone}.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact?topic=donation" className="btn btn-brand">Write to us about a donation</Link>
            <a href={CONTACT.phoneHref} className="btn btn-outline">Call us</a>
          </div>
        </div>
      </section>
    </main>
  );
}
