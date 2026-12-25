import type { StoredUpdate } from './model';
import { standingOf } from './reading';

export type Refusal = { code: 'NOT_FOUND' | 'CONFLICT' | 'VALIDATION_FAILED'; message: string };
/** `same`: already done exactly so (a retry): nothing changes. */
export type Verdict = { kind: 'go' } | { kind: 'same' } | { kind: 'no'; refusal: Refusal };

const no = (code: Refusal['code'], message: string): Verdict => ({ kind: 'no', refusal: { code, message } });
export const DRAFT_CHANGED = 'The draft changed since you opened it. Open it again and read what is there now.';

/**
 * May this draft go to doctors? Only the exact words the doctor read (`hash`), only when no claim is without an
 * original, only once its second reading has ended, and only when they say they read, in the original, each claim the
 * checker could not be sure of.
 */
export function mayPublish(u: StoredUpdate | null, hash: string, seen: readonly string[], now: Date): Verdict {
  if (!u) return no('NOT_FOUND', 'That update was not found.');
  if (!u.draft) return u.live?.hash === hash && !u.withdrawn ? { kind: 'same' } : no('CONFLICT', 'No draft is waiting.');
  if (u.draft.hash !== hash) return no('CONFLICT', DRAFT_CHANGED);
  if (u.draft.sentBackFor) return no('CONFLICT', 'This draft was sent back. It waits to be written again.');
  const { reading, claims } = standingOf(u.draft, now);
  if (reading === 'running') return no('CONFLICT', 'The second reading of this draft is under way. Wait a minute, then open it again.');
  const bare = claims.filter((c) => c.state === 'unsourced');
  if (bare.length) return no('VALIDATION_FAILED', `${bare.length} ${bare.length === 1 ? 'claim has' : 'claims have'} no original yet. Nothing goes out without one.`);
  const read = new Set(seen);
  const left = claims.filter((c) => c.state === 'look' && !read.has(c.id));
  if (left.length) return no('VALIDATION_FAILED', `Read ${left.length} more in the original first: ${left.slice(0, 3).map((c) => c.text).join('; ')}`);
  return { kind: 'go' };
}

/** May its words be changed by hand? Only in the draft that was on screen, and not in one that waits to be written again. */
export function mayReword(u: StoredUpdate | null, hash: string): Verdict {
  if (!u) return no('NOT_FOUND', 'That update was not found.');
  if (!u.draft) return no('CONFLICT', 'No draft is waiting.');
  if (u.draft.hash !== hash) return no('CONFLICT', DRAFT_CHANGED);
  return u.draft.sentBackFor ? no('CONFLICT', 'This draft was sent back. It waits to be written again.') : { kind: 'go' };
}

export function maySendBack(u: StoredUpdate | null, hash: string, reason: string): Verdict {
  if (!u) return no('NOT_FOUND', 'That update was not found.');
  if (!u.draft) return no('CONFLICT', 'No draft is waiting.');
  if (u.draft.hash !== hash) return no('CONFLICT', DRAFT_CHANGED);
  return u.draft.sentBackFor === reason ? { kind: 'same' } : { kind: 'go' };
}

/** Discarded already is done; a draft that is not the one on screen stays. */
export function mayDiscard(u: StoredUpdate | null, hash: string): Verdict {
  if (!u) return no('NOT_FOUND', 'That update was not found.');
  if (!u.draft) return { kind: 'same' };
  return u.draft.hash === hash ? { kind: 'go' } : no('CONFLICT', DRAFT_CHANGED);
}

export function mayWithdraw(u: StoredUpdate | null): Verdict {
  if (!u) return no('NOT_FOUND', 'That update was not found.');
  if (!u.live) return no('CONFLICT', 'Doctors were never shown this update.');
  return u.withdrawn ? { kind: 'same' } : { kind: 'go' };
}
