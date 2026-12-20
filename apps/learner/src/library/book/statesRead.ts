import type { LibraryStates } from '@skillrx/contracts';

/** The reads of the doctor's states still on their way, by doctor and subject. */
const out = new Map<string, Promise<LibraryStates | null>>();

/**
 * The doctor's states in a subject's notes (`GET /v1/library/subjects/:subject/states`), read once for everyone who
 * asks while a read is on its way (RCA build 4: the Library asked twice at the same instant, as it mounted and as its
 * focus arrived). A read that has answered, or failed, is not kept: the next ask reads again, so a note just read says
 * so. `key` names the doctor and the subject. `fresh` (a screen coming back into focus) starts a new read rather than
 * join one that began before the doctor left (review LOW-3: that read could miss a note she has just read); asks after
 * it join the new one.
 */
export function readStates(key: string, read: () => Promise<LibraryStates | null>, fresh = false): Promise<LibraryStates | null> {
  const going = fresh ? undefined : out.get(key);
  if (going) return going;
  const p = read().finally(() => {
    if (out.get(key) === p) out.delete(key);
  });
  out.set(key, p);
  return p;
}
