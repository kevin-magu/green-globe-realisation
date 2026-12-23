import { notFound, redirect } from 'next/navigation';
import ConfirmButton from '@components/admin/ConfirmButton';
import PhotosField from '@components/admin/PhotosField';
import SaveForm from '@components/admin/SaveForm';
import { Field, inputClass, PageHeader, secondaryButton } from '@components/admin/ui';
import { hasRole, requireMember } from '../../../../lib/server/auth';
import { getProgrammes, getProjects } from '../../../../lib/server/site-content';
import { PROJECT_STATUS } from '../../../../lib/types';
import { deleteProjectAction, saveProjectAction } from '../../../actions';

export default async function ProjectEditPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string }> }) {
  if (!hasRole(await requireMember(), 'editor')) redirect('/admin/dashboard');
  const { slug } = await params;
  const isNew = slug === 'new';
  const [programmes, projects] = await Promise.all([getProgrammes(), getProjects()]);
  const p = projects.find(x => x.slug === slug);
  if (!p && !isNew) notFound();
  return (
    <div className="max-w-3xl">
      <PageHeader title={p ? p.title : 'Add a project'}>
        {p && <form action={deleteProjectAction}><input type="hidden" name="id" value={p.slug} /><ConfirmButton question={`Delete “${p.title}” from the website for good?`} className={`${secondaryButton} text-red-700`}>Delete</ConfirmButton></form>}
      </PageHeader>
      <SaveForm action={saveProjectAction} saved={(await searchParams).saved === '1'}>
        <input type="hidden" name="original" value={p?.slug ?? ''} />
        <Field label="Title" htmlFor="title"><input id="title" name="title" required maxLength={200} defaultValue={p?.title} className={inputClass} /></Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Programme" htmlFor="programme"><select id="programme" name="programme" defaultValue={p?.programme} className={inputClass}>{programmes.map(x => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select></Field>
          <Field label="Status" htmlFor="status"><select id="status" name="status" defaultValue={p?.status ?? 'planned'} className={inputClass}>{Object.entries(PROJECT_STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
        </div>
        <Field label="Place" htmlFor="location"><input id="location" name="location" maxLength={160} defaultValue={p?.location} className={inputClass} /></Field>
        <Field label="Summary" htmlFor="summary" hint="One or two sentences, shown at the top of the page and in lists."><textarea id="summary" name="summary" rows={3} maxLength={500} defaultValue={p?.summary} className={inputClass} /></Field>
        <Field label="Text" htmlFor="body" hint="Leave an empty line between paragraphs."><textarea id="body" name="body" rows={12} maxLength={8000} defaultValue={p?.body} className={inputClass} /></Field>
        <fieldset>
          <legend className="text-[15px] font-semibold">Results</legend>
          <p className="mt-1 text-[14px] text-ink/70">Up to three figures, for example “700+” and “Seedlings planted”.</p>
          <div className="mt-3 space-y-3">
            {[1, 2, 3].map(n => (
              <div key={n} className="grid grid-cols-[1fr_2fr] gap-3">
                <input name={`value${n}`} aria-label={`Figure ${n}`} maxLength={30} defaultValue={p?.stats[n - 1]?.value} className={inputClass} />
                <input name={`label${n}`} aria-label={`What figure ${n} counts`} maxLength={60} defaultValue={p?.stats[n - 1]?.label} className={inputClass} />
              </div>
            ))}
          </div>
        </fieldset>
        <PhotosField name="images" label="Photos" hint="The first photo is the main one." initial={p?.images ?? []} />
        <label className="flex items-center gap-3"><input type="checkbox" name="featured" defaultChecked={p?.featured} className="h-5 w-5 accent-brand" />Show this project on the home page</label>
      </SaveForm>
    </div>
  );
}
