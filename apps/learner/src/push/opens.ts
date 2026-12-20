/**
 * The app tells the server it was opened (R1-211): on each signed-in start and return to the foreground, and with the
 * nudge's message id when a reminder's tap or WhatsApp link opened it. Pure helpers; useAppOpened sends.
 */

/** A return to the foreground is told at most this often (a quick app switch is not a new visit). */
export const OPEN_EVERY_MS = 10 * 60_000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The message id a notification or link carries, when it is one; anything else is null. */
export const messageId = (v: unknown): string | null => (typeof v === 'string' && UUID.test(v) ? v.toLowerCase() : null);

/** True when an open should be told now: never told yet, or told at least OPEN_EVERY_MS ago. */
export const openDue = (last: number | null, now: number): boolean => last === null || now - last >= OPEN_EVERY_MS;

/**
 * The web link's message id (`?m=` on the WhatsApp reminder's link), and the address without it, so it is told once
 * and a reload or a shared address does not tell it again.
 */
export function fromLink(href: string): { message: string | null; without: string } | null {
  let u: URL;
  try {
    u = new URL(href);
  } catch {
    return null;
  }
  if (!u.searchParams.has('m')) return null;
  const message = messageId(u.searchParams.get('m'));
  u.searchParams.delete('m');
  return { message, without: `${u.pathname}${u.search}${u.hash}` };
}
