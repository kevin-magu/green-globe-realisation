import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminNav from '@components/admin/AdminNav';
import { getSessionMember, hasRole } from '../../lib/server/auth';
import { isDatabaseConfigured } from '../../lib/server/db';
import { inboxCounts } from '../../lib/server/inbox';
import { signOutAction } from '../actions';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!isDatabaseConfigured()) redirect('/admin');
  const member = await getSessionMember();
  if (!member) redirect('/admin');
  const editor = hasRole(member, 'editor');
  const counts = editor ? await inboxCounts() : null;
  const items = [
    { href: '/admin/dashboard', label: 'Overview' },
    ...(counts ? [
      { href: '/admin/applications', label: 'Applications', badge: counts.applications },
      { href: '/admin/messages', label: 'Messages', badge: counts.messages },
    ] : []),
    { href: '/admin/posts', label: 'Stories and news' },
    ...(editor ? [
      { href: '/admin/projects', label: 'Projects' },
      { href: '/admin/programmes', label: 'Programmes' },
      { href: '/admin/people', label: 'Team page' },
      { href: '/admin/subscribers', label: 'Newsletter' },
    ] : []),
    ...(hasRole(member, 'owner') ? [{ href: '/admin/accounts', label: 'Accounts' }] : []),
    { href: '/admin/profile', label: 'Your account' },
  ];
  return (
    <>
      <header className="bg-logo text-ink">
        <div className="wrap pt-4">
          <div className="flex items-center justify-between gap-4 pb-3">
            <Link href="/admin/dashboard" className="flex items-center gap-3 font-semibold">
              <Image src="/logos/ggr-white.png" alt="" width={40} height={38} className="h-9 w-auto brightness-0" />
              <span>Website admin</span>
            </Link>
            <div className="flex items-center gap-2 text-[15px]">
              <span className="hidden md:inline">{member.displayName}</span>
              <Link href="/" target="_blank" className="hidden rounded-md border border-ink px-4 py-2 hover:bg-ink hover:text-white sm:block">View website</Link>
              <form action={signOutAction}><button type="submit" className="rounded-md border border-ink px-4 py-2 hover:bg-ink hover:text-white">Sign out</button></form>
            </div>
          </div>
          <AdminNav items={items} />
        </div>
      </header>
      <main id="content" className="wrap py-8 md:py-12">{children}</main>
    </>
  );
}
