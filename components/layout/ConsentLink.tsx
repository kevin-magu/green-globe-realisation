'use client';

import { writeChoice } from './consent-store';

export default function ConsentLink() {
  return <button type="button" onClick={() => writeChoice('unset')} className="py-1 hover:text-white hover:underline">Cookie choices</button>;
}
