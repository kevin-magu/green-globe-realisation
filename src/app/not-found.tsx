import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@components/site/blocks';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main id="content">
      <PageHead title="We could not find that page" lead="It may have moved when we rebuilt this website.">
        <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href="/" className="btn btn-light">Go to the home page</Link><Link href="/projects" className="btn btn-outline-light">See our projects</Link></div>
      </PageHead>
    </main>
  );
}
