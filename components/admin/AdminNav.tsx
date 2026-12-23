'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminNav({ items }: { items: { href: string; label: string; badge?: number }[] }) {
  const pathname = usePathname() ?? '';
  return (
    <nav aria-label="Admin" className="-mx-5 overflow-x-auto px-5 no-scrollbar md:mx-0 md:px-0">
      <ul className="flex w-max gap-1">
        {items.map(item => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`block whitespace-nowrap border-b-2 px-4 py-3 text-[14px] font-medium transition-colors ${
                  active ? 'border-leaf-tint text-white' : 'border-transparent text-white/80 hover:text-white'
                }`}
              >
                {item.label}
                {item.badge ? (
                  <span className="ml-2 inline-flex min-w-5 items-center justify-center rounded-full bg-leaf-tint px-1.5 text-[11px] font-bold text-ink">
                    <span className="sr-only">, </span>{item.badge}<span className="sr-only"> new</span>
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
