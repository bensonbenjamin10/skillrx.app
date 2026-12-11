import type { PostRecallAnswerBody, RecallRating } from '@skillrx/contracts';

/** A recall rating waiting to be sent: everything to send it again later with the same answer id (recorded once). */
export type KeptRating = Pick<PostRecallAnswerBody, 'sessionId' | 'cardId' | 'rating' | 'answerId'>;

/**
 * At most this many ratings wait on the device, in at most this many bytes (the oldest goes first past either): the
 * native store is the OS keychain / keystore, whose values should stay under 2 KB. A day's recall is at most 8 cards
 * and their second asks, so a whole session rated offline fits.
 */
export const KEPT_CAP = 20;
export const KEPT_BYTES = 1900;

const CODE: Record<RecallRating, string> = { forgot: 'f', hard: 'h', gotIt: 'g' };
const RATING: Record<string, RecallRating> = { f: 'forgot', h: 'hard', g: 'gotIt' };

/** Stored compactly: `{ doctorId, sessions: [id…], items: [[session index, card id, f|h|g, answer id]…] }`. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isId = (v: unknown): v is string => typeof v === 'string' && UUID.test(v);

export function serializeKept(doctorId: string, items: readonly KeptRating[]): string {
  const sessions = [...new Set(items.map((i) => i.sessionId))];
  return JSON.stringify({ doctorId, sessions, items: items.map((i) => [sessions.indexOf(i.sessionId), i.cardId, CODE[i.rating], i.answerId]) });
}

/** What was stored for this doctor, in order. Unreadable, or another doctor's: nothing. */
export function parseKept(raw: string | null, doctorId: string): KeptRating[] {
  if (!raw) return [];
  try {
    const o = JSON.parse(raw) as { doctorId?: unknown; sessions?: unknown; items?: unknown } | null;
    if (!o || o.doctorId !== doctorId || !Array.isArray(o.sessions) || !Array.isArray(o.items)) return [];
    const sessions = o.sessions as unknown[];
    return o.items.flatMap((i: unknown) => {
      if (!Array.isArray(i) || i.length !== 4) return [];
      const [s, cardId, code, answerId] = i as [unknown, unknown, unknown, unknown];
      const sessionId = typeof s === 'number' ? sessions[s] : undefined;
      const rating = typeof code === 'string' && Object.hasOwn(RATING, code) ? RATING[code] : undefined;
      return isId(sessionId) && isId(cardId) && isId(answerId) && rating ? [{ sessionId, cardId, rating, answerId }] : [];
    }).slice(-KEPT_CAP);
  } catch {
    return [];
  }
}

/** The list with `k` at its end (once per answer id), capped at the newest that fit. */
export function withKept(q: readonly KeptRating[], k: KeptRating): KeptRating[] {
  const next = [...q.filter((x) => x.answerId !== k.answerId), k].slice(-KEPT_CAP);
  while (next.length > 1 && serializeKept('00000000-0000-4000-8000-000000000000', next).length > KEPT_BYTES) next.shift();
  return next;
}

export const withoutKept = (q: readonly KeptRating[], answerId: string): KeptRating[] => q.filter((x) => x.answerId !== answerId);
