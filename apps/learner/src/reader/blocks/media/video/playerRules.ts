/**
 * The players' small rules, kept pure so they are tested: where a range stops, and where the native YouTube page may
 * go. Shared by the web and native players.
 */

/**
 * Pauses a range at its end once. Armed by each new play request only; a re-render never re-arms it, so after a range
 * stops the doctor can play on past its end with the player's own controls.
 */
export function createRangeStop() {
  let end: number | null = null;
  return {
    arm(at: number | null): void {
      end = at;
    },
    /** True when the player should pause now (the first time it reaches the end). */
    tick(currentTime: number): boolean {
      if (end === null || currentTime < end) return false;
      end = null;
      return true;
    },
  };
}

/**
 * Whether the native YouTube page may load a request itself: the embed's own frames (Android reports no frame, which
 * counts as the whole page), and the player page at exactly our origin. Anything else would take the whole box
 * somewhere else, so it opens outside the app instead (`opensOutside`).
 */
export function staysInPlayer(url: string, isTopFrame: boolean | undefined, origin: string): boolean {
  if (isTopFrame === false) return true;
  if (url === 'about:blank') return true;
  try {
    return new URL(url).origin === new URL(origin).origin;
  } catch {
    return false;
  }
}

/** Only an https page is handed to the system to open (YouTube's logo, a link in the player); never another scheme. */
export const opensOutside = (url: string): boolean => /^https:\/\//i.test(url);
