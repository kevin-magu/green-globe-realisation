import { redirect } from 'next/navigation';
import ConfirmButton from '@components/admin/ConfirmButton';
import { PageHeader, secondaryButton } from '@components/admin/ui';
import { hasRole, requireMember } from '../../../lib/server/auth';
import { listSubscribers } from '../../../lib/server/inbox';
import { formatDate } from '../../../lib/site';
import { deleteSubscriberAction } from '../../actions';

export default async function SubscribersPage() {
  if (!hasRole(await requireMember(), 'editor')) redirect('/admin/dashboard');
  const subscribers = await listSubscribers();
  return (
    <>
      <PageHeader title="Newsletter">{subscribers.length > 0 && <a href="/api/admin/subscribers" className={secondaryButton}>Download as CSV</a>}</PageHeader>
      {subscribers.length ? (
        <ul className="border-t border-line">
          {subscribers.map(s => (
            <li key={s.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
              <div className="min-w-0"><p className="break-all font-medium">{s.email}</p><p className="text-[14px] text-ink/70">Joined {formatDate(s.createdAt.toISOString())}</p></div>
              <form action={deleteSubscriberAction}><input type="hidden" name="id" value={s.id} /><ConfirmButton question={`Remove ${s.email} from the newsletter?`} className={`${secondaryButton} text-red-700`}>Remove</ConfirmButton></form>
            </li>
          ))}
        </ul>
      ) : <p>Nobody has signed up yet.</p>}
    </>
  );
}
