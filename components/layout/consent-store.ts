/** The visitor's cookie choice, kept in their own browser. */
export type Choice = 'yes' | 'no' | 'unset';
const KEY = 'ggr_analytics';
const EVENT = 'ggr-consent';

export function readChoice(): Choice {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'yes' || v === 'no' ? v : 'unset';
  } catch {
    return 'no';
  }
}

export function writeChoice(choice: Choice) {
  try {
    if (choice === 'unset') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch { /* storage blocked: nothing is loaded */ }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeChoice(fn: () => void) {
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', fn);
  return () => { window.removeEventListener(EVENT, fn); window.removeEventListener('storage', fn); };
}
