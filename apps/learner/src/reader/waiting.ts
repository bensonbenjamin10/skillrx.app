import { PostAttemptBody, Slug } from '@skillrx/contracts';

/**
 * An answer kept on the device after a send that got no answer (offline, or SkillRx unreachable): everything needed to
 * send it again later with the same attempt id (recorded once) and the time it was answered.
 */
export const Waiting = PostAttemptBody.extend({ slug: Slug });
export type Waiting = PostAttemptBody & { slug: string };

/**
 * At most this many answers wait on the device, in at most this many bytes (the oldest goes first past either). The
 * native store is the OS keychain / keystore, whose values should stay under 2 KB.
 */
export const WAITING_CAP = 8;
export const WAITING_BYTES = 1900;

const same = (a: Waiting, b: Pick<Waiting, 'slug' | 'phase' | 'questionId'>) => a.slug === b.slug && a.phase === b.phase && a.questionId === b.questionId;

/** The queue with `w` in it: a newer pick of the same question replaces the older one; capped at the newest. */
export function withWaiting(q: readonly Waiting[], w: Waiting): Waiting[] {
  const next = [...q.filter((x) => !same(x, w)), w].slice(-WAITING_CAP);
  while (next.length > 1 && serializeWaiting('00000000-0000-4000-8000-000000000000', next).length > WAITING_BYTES) next.shift();
  return next;
}

/** The queue without the pick for `w`'s question (sent, refused at the limit, or its topic is gone). */
export const withoutWaiting = (q: readonly Waiting[], w: Pick<Waiting, 'slug' | 'phase' | 'questionId'>): Waiting[] => q.filter((x) => !same(x, w));

/**
 * Reads what was stored for this doctor (`{ doctorId, items }`: whose answers they are, so another doctor on the same
 * device never sends them). Anything unreadable, or another doctor's, is an empty queue; a bad entry is skipped.
 */
export function parseWaiting(raw: string | null, doctorId: string): Waiting[] {
  if (!raw) return [];
  try {
    const o: unknown = JSON.parse(raw);
    if (typeof o !== 'object' || o === null) return [];
    const { doctorId: owner, items } = o as { doctorId?: unknown; items?: unknown };
    if (owner !== doctorId || !Array.isArray(items)) return [];
    return items.flatMap((i) => {
      const r = Waiting.safeParse(i);
      return r.success ? [r.data] : [];
    }).slice(-WAITING_CAP);
  } catch {
    return [];
  }
}

export const serializeWaiting = (doctorId: string, items: readonly Waiting[]): string => JSON.stringify({ doctorId, items: items.slice(-WAITING_CAP) });
