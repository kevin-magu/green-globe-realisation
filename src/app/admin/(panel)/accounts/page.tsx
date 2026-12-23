import { redirect } from 'next/navigation';
import SaveForm from '@components/admin/SaveForm';
import { card, Field, inputClass, PageHeader } from '@components/admin/ui';
import { hasRole, requireMember } from '../../../lib/server/auth';
import { listMembers } from '../../../lib/server/team';
import { formatDate } from '../../../lib/site';
import { addMemberAction, updateMemberAction } from '../../actions';

const ROLE_OPTIONS = [
  ['writer', 'Writer: drafts stories and news'],
  ['editor', 'Editor: everything except accounts'],
  ['owner', 'Owner: everything'],
];

export default async function AccountsPage() {
  if (!hasRole(await requireMember(), 'owner')) redirect('/admin/dashboard');
  const members = await listMembers();
  return (
    <div className="max-w-3xl">
      <PageHeader title="Accounts" />
      <ul className="space-y-5">
        {members.map(m => (
          <li key={m.id} className={`${card} p-5 sm:p-7`}>
            <h2 className="title-3">{m.displayName}</h2>
            <p className="mb-5 mt-1 break-all text-ink/75">{m.email}, {m.lastLoginAt ? `last signed in ${formatDate(m.lastLoginAt)}` : 'has not signed in yet'}</p>
            <SaveForm action={updateMemberAction}>
              <input type="hidden" name="id" value={m.id} />
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Role" htmlFor={`role-${m.id}`}><select id={`role-${m.id}`} name="role" defaultValue={m.role} className={inputClass}>{ROLE_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
                <Field label="New password (optional)" htmlFor={`pw-${m.id}`}><input id={`pw-${m.id}`} name="password" type="password" autoComplete="new-password" className={inputClass} /></Field>
              </div>
              <label className="flex items-center gap-3"><input type="checkbox" name="active" defaultChecked={m.active} className="h-5 w-5 accent-brand" />Can sign in</label>
            </SaveForm>
          </li>
        ))}
      </ul>
      <h2 className="title-3 mb-5 mt-12">Add an account</h2>
      <SaveForm action={addMemberAction} button="Add account" clearOnSave>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Full name" htmlFor="displayName"><input id="displayName" name="displayName" required maxLength={80} className={inputClass} /></Field>
          <Field label="Email" htmlFor="email"><input id="email" name="email" type="email" required maxLength={254} className={inputClass} /></Field>
          <Field label="Role" htmlFor="role"><select id="role" name="role" defaultValue="writer" className={inputClass}>{ROLE_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
          <Field label="Temporary password" htmlFor="password" hint="At least 10 characters. They can change it after signing in."><input id="password" name="password" type="password" autoComplete="new-password" required className={inputClass} /></Field>
        </div>
      </SaveForm>
    </div>
  );
}
