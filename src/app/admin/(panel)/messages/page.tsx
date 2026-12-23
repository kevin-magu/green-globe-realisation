import { redirect } from 'next/navigation';
import ConfirmButton from '@components/admin/ConfirmButton';
import { card, PageHeader, secondaryButton, Tabs } from '@components/admin/ui';
import { MESSAGE_TOPICS } from '../../../lib/forms';
import { hasRole, requireMember } from '../../../lib/server/auth';
import { listMessages } from '../../../lib/server/inbox';
import { formatDate } from '../../../lib/site';
import { deleteMessageAction, messageStatusAction } from '../../actions';

const TABS = [{ value: 'new', label: 'To answer' }, { value: 'answered', label: 'Answered' }];

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!hasRole(await requireMember(), 'editor')) redirect('/admin/dashboard');
  const current = (await searchParams).status === 'answered' ? 'answered' : 'new';
  const messages = await listMessages(current);
  return (
    <>
      <PageHeader title="Messages" />
      <Tabs items={TABS} current={current} />
      {!messages.length && <p>Nothing here.</p>}
      <ul className="space-y-5">
        {messages.map(m => (
          <li key={m.id} className={`${card} p-5 sm:p-7`}>
            <h2 className="title-3 break-words">{m.name}</h2>
            <p className="mt-1 text-ink/75">{MESSAGE_TOPICS[m.topic]}, {formatDate(m.createdAt.toISOString())}{m.handledBy && `, answered by ${m.handledBy}`}</p>
            <p className="mt-4 max-w-[75ch] whitespace-pre-line break-words leading-relaxed">{m.message}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
              <a href={`mailto:${m.email}`} className="link mr-2 break-all">{m.email}</a>
              <form action={messageStatusAction}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="status" value={current === 'new' ? 'answered' : 'new'} /><ConfirmButton className={secondaryButton}>{current === 'new' ? 'Mark as answered' : 'Move back'}</ConfirmButton></form>
              <form action={deleteMessageAction}><input type="hidden" name="id" value={m.id} /><ConfirmButton question="Delete this message for good?" className={`${secondaryButton} text-red-700`}>Delete</ConfirmButton></form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
