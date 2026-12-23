'use client';

import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { applyAction } from '@/app/actions';
import { APPLICATION_FORMS, type ApplicationKind, type FieldDef, type FormResult } from '@/app/lib/forms';
import { BotChecks, FieldError, inputClass, Result } from './parts';

type State = FormResult & { sent?: Record<string, string[]>; image?: File | null };

/** Shrinks the picture to at most 900 px before it is sent. This also strips its location data. */
async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/jpeg', 0.84));
  if (!blob) throw new Error('unreadable');
  return new File([blob], 'image.jpg', { type: 'image/jpeg' });
}

function Input({ f, sent, error }: { f: FieldDef; sent?: string[]; error?: string }) {
  const id = `f-${f.name}`;
  const describedBy = [f.hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  const label = <>{f.label}{!f.required && <span className="font-normal text-ink/70"> (optional)</span>}</>;
  const shared = { id, name: f.name, 'aria-invalid': !!error, 'aria-describedby': describedBy, className: inputClass(error) };
  const hint = f.hint && <p id={`${id}-hint`} className="mt-2 text-[15px] text-ink/70">{f.hint}</p>;

  if (f.type === 'checks') {
    return (
      <fieldset aria-describedby={describedBy}>
        <legend className="font-semibold">{label}</legend>
        <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
          {f.options!.map(o => (
            <label key={o} className="flex min-h-11 items-center gap-3">
              <input type="checkbox" name={f.name} value={o} defaultChecked={sent?.includes(o)} className="h-5 w-5 accent-brand" />{o}
            </label>
          ))}
        </div>
        <FieldError id={id} error={error} />
      </fieldset>
    );
  }
  return (
    <div>
      <label htmlFor={id} className="font-semibold">{label}</label>
      {f.type === 'textarea' ? <textarea rows={5} maxLength={f.max} defaultValue={sent?.[0]} {...shared} />
        : f.type === 'select' ? (
          <select key={sent?.[0]} defaultValue={sent?.[0] ?? ''} {...shared}>
            <option value="">Choose one</option>
            {f.options!.map(o => <option key={o}>{o}</option>)}
          </select>
        ) : <input type={f.type ?? 'text'} inputMode={f.type === 'url' ? 'url' : undefined} autoComplete={f.autoComplete} maxLength={f.max} defaultValue={sent?.[0]} {...shared} />}
      {hint}
      <FieldError id={id} error={error} />
    </div>
  );
}

export default function ApplicationForm({ kind }: { kind: ApplicationKind }) {
  const { fields, imageLabel } = APPLICATION_FORMS[kind];
  const [preview, setPreview] = useState<string | null>(null);
  const [state, action, pending] = useActionState<State, FormData>(async (prev, form) => {
    const sent = Object.fromEntries([...fields.map(f => f.name), 'agree'].map(n => [n, form.getAll(n).map(String)]));
    // The browser clears file inputs after each attempt, so the picture is carried over.
    const chosen = form.get('image');
    let image = prev.image ?? null;
    if (chosen instanceof File && chosen.size > 0) {
      try { image = await shrink(chosen); } catch { return { sent, image: null, error: 'Please check the highlighted fields.', fields: { image: 'This browser cannot read that picture. Try a JPEG or PNG.' } }; }
    }
    form.delete('image');
    if (image) form.set('image', image);
    try {
      return { ...(await applyAction({}, form)), sent, image };
    } catch {
      return { sent, image, error: 'The form could not be sent. Check your connection and try again.' };
    }
  }, {});
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  if (state.ok) return <Result state={state} />;
  const e = state.fields ?? {};
  // Pairs of half-width fields share a row.
  const rows: FieldDef[][] = [];
  for (const f of fields) {
    const last = rows[rows.length - 1];
    if (f.half && last?.length === 1 && last[0].half) last.push(f);
    else rows.push([f]);
  }
  return (
    <form action={action} noValidate className="relative space-y-6">
      <BotChecks />
      <input type="hidden" name="kind" value={kind} />
      <Result state={state} />
      {rows.map(row => (
        <div key={row[0].name} className={row.length === 2 ? 'grid items-start gap-6 sm:grid-cols-2' : ''}>
          {row.map(f => <Input key={f.name} f={f} sent={state.sent?.[f.name]} error={e[f.name]} />)}
        </div>
      ))}
      <div>
        <label htmlFor="f-image" className="font-semibold">{imageLabel}<span className="font-normal text-ink/70"> (optional)</span></label>
        <div className="mt-2 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {preview && <img src={preview} alt="The picture you chose" className="h-16 w-16 shrink-0 rounded-md border border-line object-cover" />}
          <input id="f-image" name="image" type="file" accept="image/*" onChange={ev => { const f = ev.target.files?.[0]; if (f) setPreview(URL.createObjectURL(f)); }}
            className="block w-full min-w-0 text-[15px] file:mr-4 file:min-h-11 file:cursor-pointer file:rounded-md file:border file:border-solid file:border-ink/35 file:bg-white file:px-4 file:font-semibold" />
        </div>
        <FieldError id="f-image" error={e.image} />
      </div>
      <div>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="agree" defaultChecked={state.sent?.agree?.[0] === 'on'} className="mt-1 h-5 w-5 shrink-0 accent-brand" />
          <span>What I have written is correct, and I have read the <Link href="/terms" className="link">terms</Link> and the <Link href="/privacy" className="link">privacy notice</Link>.</span>
        </label>
        <FieldError id="f-agree" error={e.agree} />
      </div>
      <button type="submit" disabled={pending} className="btn btn-brand w-full disabled:opacity-60 sm:w-auto">{pending ? 'Sending' : 'Send application'}</button>
    </form>
  );
}
