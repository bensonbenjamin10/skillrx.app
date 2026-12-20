import type { LibraryStates } from '@skillrx/contracts';

/** The reads of the doctor's states still on their way, by doctor and subject. */
const out = new Map<string, Promise<LibraryStates | null>>();

/**
 * The doctor's states in a subject's notes (`GET /v1/library/subjects/:subject/states`), read once for everyone who
 * asks while a read is on its way (RCA build 4: the Library asked twice at the same instant, as it mounted and as its
 * focus arrived). A read that has answered, or failed, is not kept: the next ask reads again, so a note just read says
 * so. `key` names the doctor and the subject.
 */
export function readStates(key: string, read: () => Promise<LibraryStates | null>): Promise<LibraryStates | null> {
  const going = out.get(key);
  if (going) return going;
  const p = read().finally(() => {
    if (out.get(key) === p) out.delete(key);
  });
  out.set(key, p);
  return p;
}
