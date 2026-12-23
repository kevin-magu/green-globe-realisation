'use client';

import { useEffect, useRef } from 'react';
import type { FormResult } from '@/app/lib/forms';

export const inputClass = (error?: string) =>
  `mt-2 block w-full rounded-md border bg-white px-4 py-3 text-base text-ink outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-leaf/25 ${error ? 'border-red-700' : 'border-ink/35'}`;

/** Hidden checks against scripts: a field people never see, and the time the form was opened. */
export function BotChecks() {
  const opened = useRef<HTMLInputElement>(null);
  useEffect(() => { if (opened.current) opened.current.value = String(Date.now()); }, []);
  return (
    <>
      <input ref={opened} type="hidden" name="opened_at" />
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Leave this empty<input type="text" name="url_confirm" tabIndex={-1} autoComplete="off" /></label>
      </div>
    </>
  );
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  return error ? <p id={`${id}-error`} className="mt-2 text-[15px] font-medium text-red-700">{error}</p> : null;
}

/** The result of sending a form. Takes focus, so screen readers and people on phones find it. */
export function Result({ state, dark = false }: { state: FormResult; dark?: boolean }) {
  const box = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.ok || state.error) box.current?.focus(); }, [state]);
  if (!state.ok && !state.error) return null;
  const tone = state.ok
    ? dark ? 'border-leaf-tint text-white' : 'border-leaf bg-mist text-ink'
    : dark ? 'border-red-300 text-red-100' : 'border-red-700 bg-red-50 text-red-900';
  return <p ref={box} tabIndex={-1} role={state.ok ? 'status' : 'alert'} className={`border-l-4 px-4 py-3 outline-none ${tone}`}>{state.ok ? state.message : state.error}</p>;
}
