'use client';

import { useActionState, useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { signInAction, type FormState } from '@/app/admin/actions';
import { Field, inputClass, primaryButton } from './ui';

export default function SignInForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signInAction, {});
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="space-y-5">
      <Field label="Email" htmlFor="email">
        <input key={state.email ?? ''} id="email" name="email" type="email" autoComplete="username" defaultValue={state.email} required className={inputClass} />
      </Field>
      <Field label="Password" htmlFor="password">
        <div className="relative">
          <input
            id="password"
            name="password"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            required
            className={`${inputClass} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShow(v => !v)}
            aria-label={show ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-gray-600 hover:text-ink"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </Field>
      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-[14px] text-red-800">{state.error}</p>
      )}
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        {pending ? 'Signing in' : 'Sign in'}
      </button>
    </form>
  );
}
