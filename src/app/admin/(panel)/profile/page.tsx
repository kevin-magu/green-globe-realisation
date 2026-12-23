import SaveForm from '@components/admin/SaveForm';
import { Field, inputClass, PageHeader } from '@components/admin/ui';
import { requireMember } from '../../../lib/server/auth';
import { changePasswordAction, updateProfileAction } from '../../actions';

export default async function ProfilePage() {
  const member = await requireMember();
  return (
    <div className="max-w-2xl">
      <PageHeader title="Your account" />
      <SaveForm action={updateProfileAction}>
        <Field label="Full name" htmlFor="displayName"><input id="displayName" name="displayName" required maxLength={80} defaultValue={member.displayName} className={inputClass} /></Field>
        <Field label="Job title (optional)" htmlFor="title"><input id="title" name="title" maxLength={80} defaultValue={member.title} className={inputClass} /></Field>
      </SaveForm>
      <h2 className="title-3 mb-5 mt-12">Change your password</h2>
      <SaveForm action={changePasswordAction} button="Change password" clearOnSave>
        <Field label="Current password" htmlFor="current"><input id="current" name="current" type="password" autoComplete="current-password" required className={inputClass} /></Field>
        <Field label="New password" htmlFor="next" hint="At least 10 characters."><input id="next" name="next" type="password" autoComplete="new-password" required className={inputClass} /></Field>
        <Field label="New password again" htmlFor="confirm"><input id="confirm" name="confirm" type="password" autoComplete="new-password" required className={inputClass} /></Field>
      </SaveForm>
    </div>
  );
}
