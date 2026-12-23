'use client';

import { startTransition, useActionState, useRef } from 'react';
import type { FormState } from '@/app/admin/actions';
import { primaryButton } from './ui';

/**
 * A form that reports whether it was saved. It is submitted by hand so that
 * React does not empty the fields, and what was typed stays after an error.
 */
export default function SaveForm({ action, saved = false, button = 'Save', clearOnSave = false, children }: {
  action: (prev: FormState, form: FormData) => Promise<FormState>; saved?: boolean; button?: string; clearOnSave?: boolean; children: React.ReactNode;
}) {
  const box = useRef<HTMLFormElement>(null);
  const [state, run, pending] = useActionState<FormState, FormData>(async (prev, form) => {
    const result = await action(prev, form);
    if (result?.ok && clearOnSave) box.current?.reset();
    return result ?? prev;
  }, saved ? { ok: true, message: 'Saved. The website shows it now.' } : {});
  return (
    <form ref={box} className="space-y-6" onSubmit={e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      startTransition(() => run(form));
    }}>
      {children}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button type="submit" disabled={pending} className={primaryButton}>{pending ? 'Saving' : button}</button>
        <FormNote state={state} />
      </div>
    </form>
  );
}

export function FormNote({ state }: { state: FormState }) {
  if (state.error) return <p role="alert" className="font-medium text-red-700">{state.error}</p>;
  if (state.ok) return <p role="status" className="font-medium text-brand">{state.message}</p>;
  return null;
}
