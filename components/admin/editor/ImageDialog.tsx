'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ImagePlus, Loader2, Upload } from 'lucide-react';
import Modal from '../Modal';
import { Field, inputClass, primaryButton, secondaryButton } from '../ui';
import { listLibrary, updateImageMeta, uploadImage, type MediaItem } from './api';

export interface ImageChoice {
  media: MediaItem;
  alt: string;
  caption: string;
  credit: string;
  creditUrl: string;
}

interface Props {
  open: boolean;
  title: string;
  /** Pre-filled when editing an image already in place. */
  initial?: { media: MediaItem | null; alt: string; caption: string; credit: string; creditUrl: string };
  captionLabel?: string;
  onClose: () => void;
  onDone: (choice: ImageChoice) => void;
}

/**
 * Pick a photo (upload or library), then describe it. Alt text and a credit
 * are required: every photo in a story names its source.
 */
function OpenDialog({ open, title, initial, captionLabel = 'Caption', onClose, onDone }: Props) {
  const [tab, setTab] = useState<'upload' | 'library'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [picked, setPicked] = useState<MediaItem | null>(initial?.media ?? null);
  const [library, setLibrary] = useState<MediaItem[] | null>(null);
  const [alt, setAlt] = useState(initial?.alt ?? '');
  const [caption, setCaption] = useState(initial?.caption ?? '');
  const [credit, setCredit] = useState(initial?.credit ?? '');
  const [creditUrl, setCreditUrl] = useState(initial?.creditUrl ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open || tab !== 'library' || library) return;
    listLibrary().then(setLibrary).catch(e => setError((e as Error).message));
  }, [open, tab, library]);

  useEffect(() => () => { if (localPreview) URL.revokeObjectURL(localPreview); }, [localPreview]);

  const chooseFile = (f: File | null) => {
    if (!f) return;
    setFile(f);
    setPicked(null);
    setError(null);
    setLocalPreview(URL.createObjectURL(f));
  };

  const pickFromLibrary = (m: MediaItem) => {
    setPicked(m);
    setFile(null);
    setLocalPreview(null);
    if (!alt) setAlt(m.alt);
    if (!credit) setCredit(m.credit);
    if (!creditUrl) setCreditUrl(m.creditUrl);
  };

  const preview = localPreview ?? picked?.url ?? null;
  const ready = Boolean(preview) && alt.trim().length > 2 && credit.trim().length > 1;

  const submit = async () => {
    if (!ready || busy) return;
    setBusy(true);
    setError(null);
    try {
      const meta = { alt: alt.trim(), credit: credit.trim(), creditUrl: creditUrl.trim() };
      let media: MediaItem;
      if (file) media = await uploadImage(file, meta);
      else if (picked && (picked.alt !== meta.alt || picked.credit !== meta.credit || picked.creditUrl !== meta.creditUrl)) {
        media = await updateImageMeta(picked.id, meta);
      } else media = picked!;
      setLibrary(null);
      onDone({ media, alt: meta.alt, caption: caption.trim(), credit: meta.credit, creditUrl: media.creditUrl });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      wide
      footer={
        <>
          <button type="button" onClick={onClose} className={secondaryButton}>Cancel</button>
          <button type="button" onClick={submit} disabled={!ready || busy} className={primaryButton}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {busy ? (file ? 'Uploading' : 'Saving') : 'Use this photo'}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <div className="mb-3 flex gap-1 rounded-full bg-mist p-1">
            {(['upload', 'library'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`flex-1 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors ${tab === t ? 'bg-white text-ink shadow-sm' : 'text-gray-600 hover:text-ink'}`}
              >
                {t === 'upload' ? 'Upload' : 'Library'}
              </button>
            ))}
          </div>

          {tab === 'upload' ? (
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); chooseFile(e.dataTransfer.files?.[0] ?? null); }}
              className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-md border-2 border-dashed border-gray-300 bg-mist text-center transition-colors hover:border-brand"
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <>
                  <Upload className="mb-2 h-6 w-6 text-brand" />
                  <span className="text-[14px] font-semibold text-ink">Choose a photo</span>
                  <span className="mt-1 px-6 text-[13px] text-gray-600">or drop it here. JPEG, PNG, WebP or HEIC.</span>
                </>
              )}
            </button>
          ) : (
            <div className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto">
              {library === null ? (
                <p className="col-span-3 flex items-center gap-2 py-10 text-[14px] text-gray-600"><Loader2 className="h-4 w-4 animate-spin" /> Loading the library</p>
              ) : library.length === 0 ? (
                <p className="col-span-3 py-10 text-[14px] text-gray-600">No photos uploaded yet.</p>
              ) : library.map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => pickFromLibrary(m)}
                  title={m.credit ? `Photo: ${m.credit}` : 'No credit yet'}
                  className={`relative aspect-[4/3] overflow-hidden rounded-lg border-2 ${picked?.id === m.id ? 'border-brand' : 'border-transparent'}`}
                >
                  <Image src={m.url} alt={m.alt} fill sizes="120px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
          <input
            ref={input}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => { chooseFile(e.target.files?.[0] ?? null); e.target.value = ''; }}
          />
          {tab === 'upload' && preview && (
            <button type="button" onClick={() => input.current?.click()} className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand">
              <ImagePlus className="h-4 w-4" /> Choose a different photo
            </button>
          )}
        </div>

        <div className="space-y-4">
          <Field label="Describe the photo" htmlFor="img-alt" hint="For readers who cannot see it, e.g. “Students planting an acacia seedling in Wajir”.">
            <input id="img-alt" value={alt} onChange={e => setAlt(e.target.value)} maxLength={300} className={inputClass} />
          </Field>
          <Field label="Photo credit" htmlFor="img-credit" hint="Photographer or agency, e.g. “Green Globe Realisation”.">
            <input id="img-credit" value={credit} onChange={e => setCredit(e.target.value)} maxLength={200} className={inputClass} />
          </Field>
          <Field label="Credit link (optional)" htmlFor="img-credit-url">
            <input id="img-credit-url" type="url" inputMode="url" placeholder="https://" value={creditUrl} onChange={e => setCreditUrl(e.target.value)} maxLength={500} className={inputClass} />
          </Field>
          <Field label={`${captionLabel} (optional)`} htmlFor="img-caption">
            <textarea id="img-caption" rows={2} value={caption} onChange={e => setCaption(e.target.value)} maxLength={400} className={`${inputClass} resize-none`} />
          </Field>
          {error && <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-[14px] text-red-800">{error}</p>}
          <p className="text-[12px] leading-relaxed text-gray-600">
            Only use photos you have the right to publish: your own, ones supplied for press use, or ones under a licence that allows it.
          </p>
        </div>
      </div>
    </Modal>
  );
}

/** Mounted only while open, so every opening starts with fresh fields. */
export default function ImageDialog(props: Props) {
  return props.open ? <OpenDialog {...props} /> : null;
}
