'use client';

import { startTransition, useActionState, useRef, useState } from 'react';
import { savePostAction, type FormState } from '@/app/admin/actions';
import type { Doc } from '@/app/lib/content';
import type { Photo } from '@/app/lib/types';
import RichEditor from './editor/RichEditor';
import PhotosField from './PhotosField';
import { FormNote } from './SaveForm';
import { Field, inputClass, primaryButton, secondaryButton } from './ui';

interface Props {
  post: { id: string; kind: 'story' | 'news'; title: string; dek: string; location: string; programme: string | null; body: Doc; cover: Photo | null; gallery: Photo[]; published: boolean };
  programmes: { slug: string; name: string }[];
  canPublish: boolean;
}

export default function PostEditor({ post, programmes, canPublish }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const [body, setBody] = useState<Doc>(post.body);
  const [state, run, pending] = useActionState<FormState, FormData>(savePostAction, {});
  const send = (intent: string) => {
    if (!form.current) return;
    const data = new FormData(form.current);
    data.set('body', JSON.stringify(body));
    data.set('intent', intent);
    startTransition(() => run(data));
  };
  return (
    <form ref={form} onSubmit={e => { e.preventDefault(); send('save'); }} className="space-y-6">
      <input type="hidden" name="id" value={post.id} />
      <div className="grid gap-6 sm:grid-cols-3">
        <Field label="Type" htmlFor="kind">
          <select id="kind" name="kind" defaultValue={post.kind} className={inputClass}><option value="story">Story</option><option value="news">News</option></select>
        </Field>
        <Field label="Programme (optional)" htmlFor="programme">
          <select id="programme" name="programme" defaultValue={post.programme ?? ''} className={inputClass}>
            <option value="">None</option>{programmes.map(p => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="Place (optional)" htmlFor="location"><input id="location" name="location" maxLength={160} defaultValue={post.location} className={inputClass} /></Field>
      </div>
      <Field label="Title" htmlFor="title"><input id="title" name="title" maxLength={200} defaultValue={post.title} className={inputClass} /></Field>
      <Field label="Summary" htmlFor="dek" hint="One sentence, shown under the title and in lists."><textarea id="dek" name="dek" rows={2} maxLength={400} defaultValue={post.dek} className={inputClass} /></Field>
      <PhotosField name="cover" label="Main photo" max={1} initial={post.cover ? [post.cover] : []} />
      <div>
        <p className="mb-2 text-[15px] font-semibold">Text</p>
        <div className="rounded-lg border border-line"><RichEditor initial={post.body} onChange={setBody} stickyTop={0} /></div>
      </div>
      <PhotosField name="gallery" label="More photos" hint="Shown together under the text." initial={post.gallery} />
      <div className="sticky bottom-0 z-30 -mx-5 flex flex-col gap-3 border-t border-line bg-white px-5 py-4 sm:mx-0 sm:flex-row sm:items-center sm:px-0">
        {canPublish && !post.published && <button type="button" disabled={pending} onClick={() => send('publish')} className={primaryButton}>Publish</button>}
        <button type="submit" disabled={pending} className={post.published ? primaryButton : secondaryButton}>{pending ? 'Saving' : post.published ? 'Save changes' : 'Save draft'}</button>
        {canPublish && post.published && <button type="button" disabled={pending} onClick={() => send('unpublish')} className={secondaryButton}>Take off the website</button>}
        <FormNote state={state} />
      </div>
    </form>
  );
}
