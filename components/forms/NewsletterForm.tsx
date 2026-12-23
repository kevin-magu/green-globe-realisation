'use client';

import { useActionState } from 'react';
import { subscribeAction } from '@/app/actions';
import type { FormResult } from '@/app/lib/forms';
import { BotChecks, Result } from './parts';

export default function NewsletterForm() {
  const [state, action, pending] = useActionState<FormResult & { sent?: string }, FormData>(
    // The address typed is kept, so an error does not empty the form.
    async (prev, form) => ({ ...(await subscribeAction(prev, form)), sent: String(form.get('email') ?? '') }), {});
  if (state.ok) return <div className="mt-5"><Result state={state} boxed /></div>;
  return (
    <form action={action} className="relative mt-5 space-y-3">
      <BotChecks />
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">Email address</label>
        <input id="newsletter-email" name="email" type="email" required autoComplete="email" placeholder="Email address" defaultValue={state.sent}
          className="min-h-12 w-full min-w-0 flex-1 rounded-md border border-ink bg-white px-4 text-base text-ink outline-none placeholder:text-ink/70 focus:ring-3 focus:ring-ink/30" />
        <button type="submit" disabled={pending} className="btn btn-ink disabled:opacity-60">{pending ? 'Sending' : 'Subscribe'}</button>
      </div>
      <Result state={state} boxed />
    </form>
  );
}
