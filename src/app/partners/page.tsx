import type { Metadata } from 'next';
import Link from 'next/link';
import PartnerLogos from '@components/site/PartnerLogos';
import { PageHead } from '@components/site/blocks';

export const metadata: Metadata = { title: 'Partners', description: 'The agencies, organisations and clubs that work with Green Globe Realisation in Kenya.' };

export default function PartnersPage() {
  return (
    <main id="content">
      <PageHead title="Our partners" lead="Government agencies, a county government, conservation groups and a football club have all worked with us."
        photo={{ src: '/photos/group-photo-field.jpg', alt: 'Green Globe Realisation members and partners stand in a line on a green field under a blue sky' }} />
      <section className="wrap py-14 sm:py-20"><PartnerLogos names /></section>
      <section className="bg-mist">
        <div className="wrap grid gap-8 py-14 sm:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 className="title-2">Work with us</h2>
          <div>
            <p className="lead max-w-[56ch]">Partners fund projects, plan them with us, lend equipment or share what they know. Tell us what you have in mind and we will write back.</p>
            <Link href="/join/partner" className="btn btn-brand mt-8 w-full sm:w-auto">Apply to be a partner</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
