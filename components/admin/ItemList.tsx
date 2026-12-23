import Link from 'next/link';

/** A plain list of things to edit. */
export default function ItemList({ items, empty }: { items: { href: string; title: string; note?: string }[]; empty: string }) {
  if (!items.length) return <p>{empty}</p>;
  return (
    <ul className="border-t border-line">
      {items.map(i => (
        <li key={i.href} className="border-b border-line">
          <Link href={i.href} className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
            <span className="font-medium group-hover:text-brand group-hover:underline">{i.title}</span>
            {i.note && <span className="shrink-0 text-[15px] text-ink/70">{i.note}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
