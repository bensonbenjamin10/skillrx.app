/**
 * Something half done that a reload must not lose, kept in this browser tab only (sessionStorage) and only for a short
 * while: a new tab, or the browser opened again tomorrow, does not see it (a browser copies it into a duplicated tab). The apps have no tab, and keep nothing here.
 */
export interface TabKeep<T> {
  /** What was kept and how long ago, in seconds; null when there is nothing, it is too old, or it is not whole. */
  read: (now?: number) => { value: T; age: number } | null;
  /** `null` forgets it. */
  write: (value: T | null, now?: number) => void;
}

const storage = (): Storage | null => {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
};

/** `whole` checks what a tab gave back before it is used: an older build may have written it. */
export function tabKeep<T>(key: string, seconds: number, whole: (v: unknown) => v is T): TabKeep<T> {
  return {
    read: (now = Date.now()) => {
      try {
        const raw = storage()?.getItem(key);
        if (!raw) return null;
        const { at, value } = JSON.parse(raw) as { at: number; value: unknown };
        const age = (now - at) / 1000;
        if (age >= 0 && age < seconds && whole(value)) return { value, age };
        storage()?.removeItem(key);
      } catch {
        // Not readable: as if nothing was kept.
      }
      return null;
    },
    write: (value, now = Date.now()) => {
      try {
        if (value === null) storage()?.removeItem(key);
        else storage()?.setItem(key, JSON.stringify({ at: now, value }));
      } catch {
        // What cannot be kept across a reload still holds in memory.
      }
    },
  };
}
