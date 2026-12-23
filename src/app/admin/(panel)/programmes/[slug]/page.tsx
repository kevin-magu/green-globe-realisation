import { notFound, redirect } from 'next/navigation';
import PhotosField from '@components/admin/PhotosField';
import SaveForm from '@components/admin/SaveForm';
import { Field, inputClass, PageHeader } from '@components/admin/ui';
import { hasRole, requireMember } from '../../../../lib/server/auth';
import { getProgrammes } from '../../../../lib/server/site-content';
import { saveProgrammeAction } from '../../../actions';

export default async function ProgrammeEditPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string }> }) {
  if (!hasRole(await requireMember(), 'editor')) redirect('/admin/dashboard');
  const { slug } = await params;
  const p = (await getProgrammes()).find(x => x.slug === slug);
  if (!p && slug !== 'new') notFound();
  return (
    <div className="max-w-3xl">
      <PageHeader title={p?.name ?? 'Add a programme'} />
      <SaveForm action={saveProgrammeAction} saved={(await searchParams).saved === '1'}>
        <input type="hidden" name="original" value={p?.slug ?? ''} />
        <Field label="Name" htmlFor="name"><input id="name" name="name" required maxLength={120} defaultValue={p?.name} className={inputClass} /></Field>
        <Field label="Summary" htmlFor="tagline" hint="One sentence, shown at the top of the page and in lists."><textarea id="tagline" name="tagline" rows={2} maxLength={300} defaultValue={p?.tagline} className={inputClass} /></Field>
        <Field label="Text" htmlFor="body" hint="Leave an empty line between paragraphs."><textarea id="body" name="body" rows={10} maxLength={6000} defaultValue={p?.body} className={inputClass} /></Field>
        <Field label="Aims" htmlFor="objectives" hint="One on each line."><textarea id="objectives" name="objectives" rows={6} maxLength={4000} defaultValue={p?.objectives.join('\n')} className={inputClass} /></Field>
        <PhotosField name="image" label="Photo" max={1} initial={p?.image ? [{ src: p.image, alt: p.imageAlt }] : []} />
      </SaveForm>
    </div>
  );
}
