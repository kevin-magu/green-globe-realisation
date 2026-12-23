import Link from 'next/link';
import React from 'react';

/** Shared admin styles, taken from the public site so both look like one product. */

export const inputClass =
  'w-full rounded-md border border-ink/35 bg-white px-4 py-3 text-base text-ink placeholder:text-ink/60 outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:bg-gray-50';

export const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-md bg-logo px-6 py-3 text-[15px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white disabled:opacity-60';

export const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-md border border-ink/35 bg-white px-5 py-2.5 text-[14px] font-semibold text-ink transition-colors hover:border-ink disabled:opacity-60';

export const card = 'rounded-lg border border-line bg-white';

export function Field({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[15px] font-semibold text-ink">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-[13px] text-ink/70">{hint}</p>}
    </div>
  );
}

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="text-[1.75rem] leading-tight md:text-[2.125rem]">{title}</h1>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

/** Links that switch between lists, such as new, approved and declined. */
export function Tabs({ items, current }: { items: { value: string; label: string }[]; current: string }) {
  return (
    <nav aria-label="Filter" className="mb-6 flex flex-wrap gap-2">
      {items.map(i => (
        <Link key={i.value} href={`?status=${i.value}`} aria-current={i.value === current ? 'page' : undefined}
          className={`rounded-md border px-4 py-2 text-[15px] font-medium ${i.value === current ? 'border-logo bg-logo text-ink' : 'border-line hover:border-ink'}`}>
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
