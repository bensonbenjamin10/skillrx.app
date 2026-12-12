/**
 * What a tab last showed, kept in memory for this run of the app, so that switching between Today and the Library
 * paints at once and refreshes quietly instead of flashing its loading shapes each time. Kept per doctor: another
 * sign-in on this device never sees it. Never written to the device; the server stays the authority and every showing
 * loads again.
 */
const kept = new Map<string, { who: string; value: unknown }>();

export function lastLoad<T>(key: string, who: string | null | undefined): T | null {
  const k = kept.get(key);
  return k && who && k.who === who ? (k.value as T) : null;
}

export function keepLoad<T>(key: string, who: string | null | undefined, value: T): void {
  if (who) kept.set(key, { who, value });
}

/** Test seam. */
export const forgetLoads = (): void => kept.clear();
