import Link from 'next/link';
import { PageHeader } from '@components/admin/ui';
import { hasRole, requireMember } from '../../../lib/server/auth';
import { listPosts } from '../../../lib/server/admin-content';
import { inboxCounts } from '../../../lib/server/inbox';
import { isMailConfigured } from '../../../lib/server/mail';

export default async function DashboardPage() {
  const member = await requireMember();
  const editor = hasRole(member, 'editor');
  const [counts, posts] = await Promise.all([editor ? inboxCounts() : null, listPosts()]);
  const drafts = posts.filter(p => p.status === 'draft' && (editor || p.authorId === member.id));
  const rows: [string, string, number][] = counts ? [
    ['/admin/applications', 'Applications to read', counts.applications],
    ['/admin/messages', 'Messages to answer', counts.messages],
    ['/admin/subscribers', 'Newsletter subscribers', counts.subscribers],
  ] : [];
  return (
    <>
      <PageHeader title={`Hello, ${member.displayName.split(' ')[0]}`} />
      {editor && !isMailConfigured() && (
        <p className="mb-8 border-l-4 border-soil bg-mist px-4 py-3">Emails are switched off, so applicants do not get a reply automatically. Add the SMTP values to the hosting settings to switch them on.</p>
      )}
      {rows.length > 0 && (
        <ul className="border-t border-line">
          {rows.map(([href, label, n]) => (
            <li key={href} className="border-b border-line">
              <Link href={href} className="flex items-center justify-between gap-4 py-5 hover:text-brand"><span className="text-[1.125rem] font-medium">{label}</span><span className="text-[1.75rem] font-semibold">{n}</span></Link>
            </li>
          ))}
        </ul>
      )}
      <h2 className="title-3 mb-4 mt-12">Drafts</h2>
      {drafts.length ? (
        <ul className="border-t border-line">{drafts.map(d => <li key={d.id} className="border-b border-line"><Link href={`/admin/posts/${d.id}`} className="block py-4 font-medium hover:text-brand">{d.title || 'Untitled'}</Link></li>)}</ul>
      ) : <p>There are no drafts.</p>}
    </>
  );
}
