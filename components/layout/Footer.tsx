import Image from 'next/image';
import Link from 'next/link';
import NewsletterForm from '@components/forms/NewsletterForm';
import { CONTACT, SITE_NAME } from '@/app/lib/site';
import ConsentLink from './ConsentLink';

const LINKS = [
  ['/about', 'About us'], ['/programmes', 'Programmes'], ['/projects', 'Projects'], ['/stories', 'Stories'],
  ['/news', 'News'], ['/partners', 'Partners'], ['/join', 'Join us'], ['/donate', 'Donate'],
];

export default function Footer() {
  return (
    <footer className="bg-forest text-white">
      <div className="wrap grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.4fr] lg:gap-16 lg:py-20">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logos/ggr-white.png" alt="" width={56} height={53} className="h-12 w-auto" />
            <span className="text-xl font-semibold leading-[1.1] tracking-display">Green Globe<br />Realisation</span>
          </Link>
          <address className="mt-7 space-y-2 not-italic text-white/85">
            <p><a href={CONTACT.mapHref} target="_blank" rel="noopener noreferrer" className="inline-block py-1 hover:text-white hover:underline">{CONTACT.address}</a></p>
            <p><a href={CONTACT.phoneHref} className="inline-block py-1 hover:text-white hover:underline">{CONTACT.phone}</a></p>
            <p><a href={`mailto:${CONTACT.email}`} className="inline-block break-all py-1 hover:text-white hover:underline">{CONTACT.email}</a></p>
          </address>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6">
            {LINKS.map(([href, label]) => (
              <li key={href}><Link href={href} className="inline-block py-2 text-white/85 hover:text-white hover:underline">{label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-2 lg:col-span-1">
          <h2 className="text-xl">News from the field, by email</h2>
          <p className="mt-2 text-white/85">We write when there is a planting day to join or a project to report on.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-col gap-3 py-6 text-[15px] text-white/80 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE_NAME}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            <li><Link href="/privacy" className="inline-block py-1 hover:text-white hover:underline">Privacy</Link></li>
            <li><Link href="/terms" className="inline-block py-1 hover:text-white hover:underline">Terms</Link></li>
            <li><ConsentLink /></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
