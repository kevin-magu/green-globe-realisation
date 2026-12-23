'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useSyncExternalStore } from 'react';
import { readChoice, subscribeChoice, writeChoice } from './consent-store';

// The Google Analytics property the PHP site already reported to.
const GA_ID = 'G-RKXH6ENQNG';

/** Asks before loading Google Analytics. Nothing is loaded or stored until the visitor accepts. */
export default function Consent() {
  // On the server the choice is unknown, so neither the banner nor the script is rendered.
  const choice = useSyncExternalStore(subscribeChoice, readChoice, () => 'no' as const);

  if (choice === 'yes') {
    return (
      <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="ga" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
        </Script>
      </>
    );
  }
  if (choice === 'no') return null;

  const decide = (next: 'yes' | 'no') => {
    // Changing an earlier "yes" needs a reload to unload the script.
    const loaded = 'dataLayer' in window;
    writeChoice(next);
    if (next === 'no' && loaded) location.reload();
  };
  return (
    <section aria-label="Cookies" className="fixed inset-x-3 bottom-3 z-40 rounded-lg border border-line bg-white p-5 shadow-2xl shadow-ink/20 sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-md">
      <p className="text-[15px] leading-relaxed">
        May we use Google Analytics to count visits? It sets cookies. The site works the same if you say no. <Link href="/privacy" className="link">Privacy</Link>
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={() => decide('yes')} className="btn btn-outline min-h-11 flex-1 px-4 py-2 text-[15px]">Accept</button>
        <button type="button" onClick={() => decide('no')} className="btn btn-outline min-h-11 flex-1 px-4 py-2 text-[15px]">No thanks</button>
      </div>
    </section>
  );
}
