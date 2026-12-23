import { notFound, redirect } from 'next/navigation';
import ConfirmButton from '@components/admin/ConfirmButton';
import PhotosField from '@components/admin/PhotosField';
import SaveForm from '@components/admin/SaveForm';
import { Field, inputClass, PageHeader, secondaryButton } from '@components/admin/ui';
import { hasRole, requireMember } from '../../../../lib/server/auth';
import { getPeople } from '../../../../lib/server/site-content';
import { deletePersonAction, savePersonAction } from '../../../actions';

export default async function PersonEditPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string }> }) {
  if (!hasRole(await requireMember(), 'editor')) redirect('/admin/dashboard');
  const { slug } = await params;
  const p = (await getPeople()).find(x => x.slug === slug);
  if (!p && slug !== 'new') notFound();
  return (
    <div className="max-w-3xl">
      <PageHeader title={p?.name ?? 'Add a person'}>
        {p && <form action={deletePersonAction}><input type="hidden" name="id" value={p.slug} /><ConfirmButton question={`Take ${p.name} off the team page?`} className={`${secondaryButton} text-red-700`}>Delete</ConfirmButton></form>}
      </PageHeader>
      <SaveForm action={savePersonAction} saved={(await searchParams).saved === '1'}>
        <input type="hidden" name="original" value={p?.slug ?? ''} />
        <Field label="Full name" htmlFor="name"><input id="name" name="name" required maxLength={120} defaultValue={p?.name} className={inputClass} /></Field>
        <Field label="Position" htmlFor="role"><input id="role" name="role" maxLength={120} defaultValue={p?.role} className={inputClass} /></Field>
        <Field label="About them" htmlFor="bio" hint="Leave an empty line between paragraphs."><textarea id="bio" name="bio" rows={8} maxLength={4000} defaultValue={p?.bio} className={inputClass} /></Field>
        <PhotosField name="photo" label="Photo" max={1} fixedAlt initial={p?.photo ? [{ src: p.photo, alt: '' }] : []} />
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="LinkedIn (optional)" htmlFor="linkedin"><input id="linkedin" name="linkedin" type="url" maxLength={300} placeholder="https://" defaultValue={p?.linkedin} className={inputClass} /></Field>
          <Field label="X (optional)" htmlFor="twitter"><input id="twitter" name="twitter" type="url" maxLength={300} placeholder="https://" defaultValue={p?.twitter} className={inputClass} /></Field>
        </div>
      </SaveForm>
    </div>
  );
}
