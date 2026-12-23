'use client';

import { useActionState } from 'react';
import { messageAction } from '@/app/actions';
import { MESSAGE_TOPICS, type FormResult, type MessageTopic } from '@/app/lib/forms';
import { BotChecks, FieldError, inputClass, Result } from './parts';

export default function ContactForm({ topic = 'general' }: { topic?: MessageTopic }) {
  const [state, action, pending] = useActionState<FormResult & { sent?: Record<string, string> }, FormData>(
    // What was typed is kept, so a mistake does not empty the form.
    async (prev, form) => ({
      ...(await messageAction(prev, form)),
      sent: Object.fromEntries(['topic', 'name', 'email', 'message'].map(k => [k, String(form.get(k) ?? '')])),
    }), {});
  const e = state.fields ?? {};
  const v = state.sent ?? {};
  if (state.ok) return <Result state={state} />;
  return (
    <form action={action} noValidate className="relative space-y-6">
      <BotChecks />
      <Result state={state} />
      <div>
        <label htmlFor="topic" className="font-semibold">What is it about?</label>
        <select key={v.topic} id="topic" name="topic" defaultValue={v.topic ?? topic} className={inputClass(e.topic)}>
          {Object.entries(MESSAGE_TOPICS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
        <FieldError id="topic" error={e.topic} />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="font-semibold">Your name</label>
          <input id="name" name="name" autoComplete="name" maxLength={120} defaultValue={v.name} aria-invalid={!!e.name} aria-describedby={e.name && 'name-error'} className={inputClass(e.name)} />
          <FieldError id="name" error={e.name} />
        </div>
        <div>
          <label htmlFor="email" className="font-semibold">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" maxLength={254} defaultValue={v.email} aria-invalid={!!e.email} aria-describedby={e.email && 'email-error'} className={inputClass(e.email)} />
          <FieldError id="email" error={e.email} />
        </div>
      </div>
      <div>
        <label htmlFor="message" className="font-semibold">Your message</label>
        <textarea id="message" name="message" rows={7} maxLength={5000} defaultValue={v.message} aria-invalid={!!e.message} aria-describedby={e.message && 'message-error'} className={inputClass(e.message)} />
        <FieldError id="message" error={e.message} />
      </div>
      <button type="submit" disabled={pending} className="btn btn-brand w-full disabled:opacity-60 sm:w-auto">{pending ? 'Sending' : 'Send message'}</button>
    </form>
  );
}
