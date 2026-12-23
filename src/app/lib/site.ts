/** The public address of the site, for canonical links, the sitemap and emails. */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return 'http://localhost:3000';
}

export const SITE_NAME = 'Green Globe Realisation';

export const CONTACT = {
  email: 'info@greengloberealisation.org',
  phone: '+254 208 000 117',
  phoneHref: 'tel:+254208000117',
  address: 'Mwingi Road, Kileleshwa, Nairobi',
  mapHref: 'https://www.google.com/maps/search/?api=1&query=Mwingi+Road+Kileleshwa+Nairobi',
};

export const PARTNERS: { name: string; logo: string; dark?: boolean }[] = [
  { name: 'Kenya Defence Forces', logo: '/logos/kenya-defence-forces.png' },
  { name: 'Kenya Forest Service', logo: '/logos/kenya-forest-service.png', dark: true },
  { name: 'Kenya Wildlife Service', logo: '/logos/kenya-wildlife-service.png' },
  { name: 'Ministry of Environment, Climate Change and Forestry', logo: '/logos/ministry-of-environment.png' },
  { name: 'National Environment Management Authority', logo: '/logos/nema.png', dark: true },
  { name: 'Kenya Red Cross', logo: '/logos/kenya-red-cross.png' },
  { name: 'Wajir County Government', logo: '/logos/wajir-county.png' },
  { name: 'Seedballs Kenya', logo: '/logos/seedballs-kenya.png' },
  { name: 'Nobility of Nature', logo: '/logos/nobility-of-nature.png' },
  { name: 'Madina Football Club', logo: '/logos/madina-football-club.png' },
];

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Nairobi' }).format(new Date(iso));
}
