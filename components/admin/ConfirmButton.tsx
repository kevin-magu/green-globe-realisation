'use client';

import { useFormStatus } from 'react-dom';

/** A submit button that can ask first. */
export default function ConfirmButton({ question, className, children }: { question?: string; className: string; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} onClick={e => { if (question && !window.confirm(question)) e.preventDefault(); }} className={className}>
      {children}
    </button>
  );
}
