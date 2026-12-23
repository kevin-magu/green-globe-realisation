'use client';

import { useId, useRef, useState } from 'react';
import type { Photo } from '@/app/lib/types';
import { uploadImage } from './editor/api';
import { inputClass, secondaryButton } from './ui';

/** Upload, describe, order and remove photos. Sends them with the form as JSON. */
export default function PhotosField({ name, label, hint, initial, max = 30, fixedAlt }: {
  name: string; label: string; hint?: string; initial: Photo[]; max?: number;
  /** For portraits: the person's name describes the photo, so no description is asked for. */
  fixedAlt?: boolean;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError('');
    for (const file of Array.from(files).slice(0, max === 1 ? 1 : max - photos.length)) {
      try {
        const item = await uploadImage(file, { alt: '', credit: '', creditUrl: '' });
        setPhotos(p => (max === 1 ? [{ src: item.url, alt: '' }] : [...p, { src: item.url, alt: '' }]));
      } catch (e) {
        setError((e as Error).message);
      }
    }
    setBusy(false);
    if (input.current) input.current.value = '';
  };
  const small = 'min-h-9 rounded-md px-2 text-[14px] font-semibold text-brand hover:underline';

  return (
    <div>
      <p className="text-[15px] font-semibold">{label}</p>
      {hint && <p className="mt-1 text-[14px] text-ink/70">{hint}</p>}
      <input type="hidden" name={name} value={JSON.stringify(photos)} />
      <ul className="mt-3 space-y-3">
        {photos.map((p, i) => (
          <li key={p.src} className="flex flex-col gap-3 rounded-lg border border-line p-3 sm:flex-row sm:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt="" className="h-24 w-32 shrink-0 rounded-md bg-mist object-cover" />
            <div className="min-w-0 flex-1">
              {!fixedAlt && (
                <>
                  <label htmlFor={`${id}-${i}`} className="text-[14px]">What does the photo show?</label>
                  <input id={`${id}-${i}`} value={p.alt} maxLength={300} className={`${inputClass} mt-1`}
                    onChange={e => setPhotos(all => all.map((x, n) => (n === i ? { ...x, alt: e.target.value } : x)))} />
                </>
              )}
              <div className="mt-1 flex gap-2">
                {i > 0 && <button type="button" className={small} onClick={() => setPhotos(all => [all[i], ...all.filter((_, n) => n !== i)])}>Move to first</button>}
                <button type="button" className={`${small} text-red-700`} onClick={() => setPhotos(all => all.filter((_, n) => n !== i))}>Remove</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <input ref={input} type="file" accept="image/*" multiple={max > 1} hidden onChange={e => add(e.target.files)} />
      {(photos.length < max || max === 1) && (
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className={`${secondaryButton} mt-3`}>
          {busy ? 'Uploading' : max === 1 && photos.length ? 'Choose another photo' : max === 1 ? 'Add a photo' : 'Add photos'}
        </button>
      )}
      {error && <p role="alert" className="mt-2 font-medium text-red-700">{error}</p>}
    </div>
  );
}
