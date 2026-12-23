'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';

interface Item { href: string; label: string }

const ABOUT: Item[] = [
  { href: '/about', label: 'Who we are' },
  { href: '/about#team', label: 'Our team' },
  { href: '/partners', label: 'Partners' },
  { href: '/advocacy', label: 'Advocacy' },
];
const REST: Item[] = [
  { href: '/projects', label: 'Projects' },
  { href: '/stories', label: 'Stories' },
  { href: '/news', label: 'News' },
  { href: '/join', label: 'Join us' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar({ programmes }: { programmes: Item[] }) {
  const pathname = usePathname() ?? '/';
  const [menu, setMenu] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  // The section unfolded in the phone menu.
  const [section, setSection] = useState<string | null>(null);
  const bar = useRef<HTMLElement>(null);
  const groups = [
    { label: 'About', items: ABOUT, active: ['/about', '/partners', '/advocacy'].some(p => pathname.startsWith(p)) },
    { label: 'Programmes', items: [...programmes, { href: '/programmes', label: 'All programmes' }], active: pathname.startsWith('/programmes') },
  ];
  const close = () => { setMenu(null); setOpen(false); setSection(null); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(null); setOpen(false); } };
    const onDown = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setMenu(null); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, []);

  // The page behind the phone menu stays still, and the menu closes if the window grows past it.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const wide = window.matchMedia('(min-width: 1100px)');
    const onWide = () => setOpen(false);
    wide.addEventListener('change', onWide);
    return () => { document.body.style.overflow = ''; wide.removeEventListener('change', onWide); };
  }, [open]);

  const linkClass = (active: boolean) =>
    `inline-flex h-11 items-center gap-1 whitespace-nowrap rounded-md px-3 text-[15px] font-medium transition-colors hover:bg-mist ${active ? 'text-brand' : 'text-ink'}`;

  return (
    <header ref={bar} className="sticky top-0 z-50 border-b border-line bg-white">
      <div className="wrap flex h-[72px] items-center justify-between gap-3 sm:gap-6">
        <Link href="/" onClick={close} className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Image src="/logos/ggr-green.png" alt="" width={48} height={46} priority className="h-10 w-auto" />
          <span className="text-[15px] font-semibold leading-[1.1] min-[360px]:text-[17px] tracking-display">Green Globe<br />Realisation</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center min-[1100px]:flex">
          {groups.map(g => (
            <div key={g.label} className="relative">
              <button type="button" aria-expanded={menu === g.label} onClick={() => setMenu(m => (m === g.label ? null : g.label))} className={linkClass(g.active)}>
                {g.label}
                <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${menu === g.label ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {menu === g.label && (
                  <motion.ul
                    initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}
                    className="absolute left-0 top-[calc(100%+8px)] w-72 rounded-lg border border-line bg-white p-2 shadow-xl shadow-ink/10"
                  >
                    {g.items.map(i => (
                      <li key={i.href}>
                        <Link href={i.href} onClick={close} className="block rounded-md px-3 py-2.5 text-[15px] font-medium hover:bg-mist hover:text-brand">{i.label}</Link>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          ))}
          {REST.map(i => (
            <Link key={i.href} href={i.href} onClick={close} aria-current={pathname.startsWith(i.href) ? 'page' : undefined} className={linkClass(pathname.startsWith(i.href))}>
              {i.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/donate" onClick={close} className="btn btn-brand min-h-11 px-4 py-2 sm:px-5 text-[15px]">Donate</Link>
          <button type="button" onClick={() => { setOpen(o => !o); setSection(null); }} aria-expanded={open} aria-controls="phone-menu" aria-label={open ? 'Close menu' : 'Open menu'}
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-md hover:bg-mist min-[1100px]:hidden">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="phone-menu" aria-label="Main"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
            className="absolute inset-x-0 top-full h-[calc(100dvh-73px)] overflow-y-auto overscroll-contain bg-white min-[1100px]:hidden"
          >
            <ul className="wrap pb-12 pt-2">
              {groups.map(g => {
                const unfolded = section === g.label;
                const id = `phone-${g.label.toLowerCase()}`;
                return (
                  <li key={g.label} className="border-b border-line">
                    <button type="button" aria-expanded={unfolded} aria-controls={id} onClick={() => setSection(unfolded ? null : g.label)}
                      className={`flex w-full items-center justify-between py-4 text-left text-[1.375rem] font-semibold tracking-display ${g.active ? 'text-brand' : ''}`}>
                      {g.label}
                      <ChevronDown aria-hidden className={`h-6 w-6 shrink-0 transition-transform ${unfolded ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {unfolded && (
                        <motion.div id={id} className="overflow-hidden" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.2 }}>
                          <ul className="pb-4">
                            {g.items.map(i => (
                              <li key={i.href}>
                                <Link href={i.href} onClick={close} aria-current={pathname === i.href ? 'page' : undefined}
                                  className={`flex min-h-12 items-center rounded-md px-4 py-2 text-[17px] active:bg-mist ${pathname === i.href ? 'font-semibold text-brand' : ''}`}>{i.label}</Link>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
              {REST.map(i => (
                <li key={i.href} className="border-b border-line">
                  <Link href={i.href} onClick={close} aria-current={pathname.startsWith(i.href) ? 'page' : undefined}
                    className={`block py-4 text-[1.375rem] font-semibold tracking-display ${pathname.startsWith(i.href) ? 'text-brand' : ''}`}>{i.label}</Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
