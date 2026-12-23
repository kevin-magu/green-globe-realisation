'use client';

import { useActionState } from 'react';
import { subscribeAction } from '@/app/actions';
import { BotChecks, Result } from './parts';

export default function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeAction, {});
  if (state.ok) return <div className="mt-5"><Result state={state} dark /></div>;
  return (
    <form action={action} className="relative mt-5 space-y-3">
      <BotChecks />
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">Email address</label>
        <input id="newsletter-email" name="email" type="email" required autoComplete="email" placeholder="Email address"
          className="min-h-12 w-full min-w-0 flex-1 rounded-md border border-white/45 bg-transparent px-4 text-base text-white outline-none placeholder:text-white/75 focus:border-white focus:ring-3 focus:ring-white/25" />
        <button type="submit" disabled={pending} className="btn btn-light disabled:opacity-60">{pending ? 'Sending' : 'Subscribe'}</button>
      </div>
      <Result state={state} dark />
    </form>
  );
}
