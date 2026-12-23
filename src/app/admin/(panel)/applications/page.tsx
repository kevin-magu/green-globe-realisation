import { redirect } from 'next/navigation';
import ConfirmButton from '@components/admin/ConfirmButton';
import { card, PageHeader, primaryButton, secondaryButton, Tabs } from '@components/admin/ui';
import { APPLICATION_FORMS, APPLICATION_LABEL, type ApplicationStatus } from '../../../lib/forms';
import { hasRole, requireMember } from '../../../lib/server/auth';
import { listApplications } from '../../../lib/server/inbox';
import { formatDate } from '../../../lib/site';
import { decideApplicationAction, deleteApplicationAction } from '../../actions';

const TABS = [{ value: 'new', label: 'New' }, { value: 'approved', label: 'Approved' }, { value: 'declined', label: 'Declined' }];

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!hasRole(await requireMember(), 'editor')) redirect('/admin/dashboard');
  const { status } = await searchParams;
  const current = (TABS.some(t => t.value === status) ? status : 'new') as ApplicationStatus;
  const applications = await listApplications(current);
  return (
    <>
      <PageHeader title="Applications" />
      <Tabs items={TABS} current={current} />
      {!applications.length && <p>Nothing here.</p>}
      <ul className="space-y-5">
        {applications.map(a => {
          const label = (key: string) => APPLICATION_FORMS[a.kind].fields.find(f => f.name === key)?.label ?? key;
          return (
            <li key={a.id} className={`${card} p-5 sm:p-7`}>
              <div className="flex flex-col gap-5 sm:flex-row">
                {/* Private picture behind the sign-in, so it cannot go through the image optimiser. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {a.hasImage && <img src={`/api/admin/applications/${a.id}/image`} alt="" className="h-24 w-24 shrink-0 rounded-md border border-line bg-white object-contain" />}
                <div className="min-w-0 flex-1">
                  <h2 className="title-3 break-words">{a.organisation || a.name}</h2>
                  <p className="mt-1 text-ink/75">{APPLICATION_LABEL[a.kind]}, {formatDate(a.createdAt.toISOString())}, {a.reference}{a.handledBy && `, handled by ${a.handledBy}`}</p>
                  <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                    {a.organisation && <div><dt className="text-[14px] text-ink/70">Contact person</dt><dd>{a.name}</dd></div>}
                    <div><dt className="text-[14px] text-ink/70">Email</dt><dd><a href={`mailto:${a.email}`} className="link break-all">{a.email}</a></dd></div>
                    {a.phone && <div><dt className="text-[14px] text-ink/70">Phone</dt><dd><a href={`tel:${a.phone.replace(/[^\d+]/g, '')}`} className="link">{a.phone}</a></dd></div>}
                    {Object.entries(a.details).map(([k, v]) => (
                      <div key={k} className={v.length > 80 ? 'sm:col-span-2' : ''}><dt className="text-[14px] text-ink/70">{label(k)}</dt><dd className="whitespace-pre-line break-words">{v}</dd></div>
                    ))}
                  </dl>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
                {current === 'new' && (
                  <>
                    <form action={decideApplicationAction}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="status" value="approved" /><ConfirmButton className={primaryButton}>Approve</ConfirmButton></form>
                    <form action={decideApplicationAction}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="status" value="declined" /><ConfirmButton question={`Decline the application from ${a.organisation || a.name}?`} className={secondaryButton}>Decline</ConfirmButton></form>
                  </>
                )}
                <form action={deleteApplicationAction}><input type="hidden" name="id" value={a.id} /><ConfirmButton question="Delete this application and its picture for good?" className={`${secondaryButton} text-red-700`}>Delete</ConfirmButton></form>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
