/**
 * What a tab last showed, kept in memory for this run of the app, so that switching between Today and the Library
 * paints at once and refreshes quietly instead of flashing its loading shapes each time. Kept per doctor: another
 * sign-in on this device never sees it. Never written to the device; the server stays the authority and every showing
 * loads again.
 */
const kept = new Map<string, { who: string; value: unknown }>();
/** How many times everything was forgotten: a page still mounted from before knows its address may name the old goal's book. */
let times = 0;
export const timesForgotten = (): number => times;

export function lastLoad<T>(key: string, who: string | null | undefined): T | null {
  const k = kept.get(key);
  return k && who && k.who === who ? (k.value as T) : null;
}

export function keepLoad<T>(key: string, who: string | null | undefined, value: T): void {
  if (who) kept.set(key, { who, value });
}

/**
 * A load's answer arrives: kept, with what the page keeps from it (`onData`), only while the load is still wanted
 * (`live`). A load still out at sign-out or after a goal switch's retry writes nothing (review LOW-1). True when kept.
 */
export function landLoad<T>(
  live: boolean,
  key: string,
  who: string | null | undefined,
  data: T,
  onData?: (data: T, who: string | null | undefined) => void,
): boolean {
  if (!live) return false;
  keepLoad(key, who, data);
  onData?.(data, who);
  return true;
}

/** Forgets one page: the server says it is gone, so it is never painted from memory again. */
export const forgetLoad = (key: string): boolean => kept.delete(key);

/**
 * Forgets everything kept: at sign-out, and when a goal switch is saved (the subject, the plan and the book may all
 * have changed, so no tab may paint the old ones first).
 */
export const forgetLoads = (): void => {
  kept.clear();
  times += 1;
};
