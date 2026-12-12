import type { MediaPass } from '@skillrx/contracts';

/** Fetch a new pass again when the one held has less than this left: well inside its 24-hour grace. */
export const PASS_REFRESH_MS = 12 * 3600_000;

type Held = { doctorId: string; pass: MediaPass } | null;

/**
 * The signed-in doctor's picture pass, shared by every picture on screen: one request for a page of pictures, kept
 * while it has more than 12 hours left, never handed to another doctor after a switch of account.
 */
export function createPassStore(fetchPass: () => Promise<MediaPass>, now: () => number = Date.now) {
  let held: Held = null;
  let inflight: { doctorId: string; promise: Promise<string> } | null = null;

  const fresh = (doctorId: string): string | null =>
    held && held.doctorId === doctorId && new Date(held.pass.expiresAt).getTime() - now() > PASS_REFRESH_MS ? held.pass.pass : null;

  return {
    /** The pass, if one fresh for this doctor is held now; no request. */
    peek: fresh,
    /** The pass for this doctor: the held one, or one request shared by every caller. A failure rejects and is not kept. */
    get(doctorId: string): Promise<string> {
      const have = fresh(doctorId);
      if (have) return Promise.resolve(have);
      if (inflight?.doctorId === doctorId) return inflight.promise;
      const promise = fetchPass().then(
        (pass) => {
          held = { doctorId, pass };
          inflight = null;
          return pass.pass;
        },
        (e: unknown) => {
          inflight = null;
          throw e;
        },
      );
      inflight = { doctorId, promise };
      return promise;
    },
  };
}
