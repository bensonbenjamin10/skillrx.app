/** How many recent searches the start screen lists (board SearchStartPhone draws four). */
export const RECENT_MAX = 6;

/** The list kept on the device: newest first, one entry per search whatever its case, the doctor's id inside. */
export interface RecentHeld {
  doctor: string;
  words: string[];
}

/** `words` put first, an older entry with the same words (any case) dropped, the list cut to `RECENT_MAX`. */
export function withRecent(list: readonly string[], words: string): string[] {
  // Six searches stay well inside the device store's 2 KB (review L8).
  const w = words.trim().slice(0, 100);
  if (w.length < 2) return [...list];
  const key = w.toLowerCase();
  return [w, ...list.filter((x) => x.toLowerCase() !== key)].slice(0, RECENT_MAX);
}

/** The stored value read back: someone else's list, or anything unreadable, is an empty one. */
export function recentOf(raw: string | null, doctor: string): string[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw) as Partial<RecentHeld>;
    if (v.doctor !== doctor || !Array.isArray(v.words)) return [];
    return v.words.filter((x): x is string => typeof x === 'string' && x.trim().length >= 2).slice(0, RECENT_MAX);
  } catch {
    return [];
  }
}
