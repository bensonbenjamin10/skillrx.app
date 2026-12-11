/**
 * A line one screen leaves for the next one to show as a toast ("3 rated. The rest wait on Today." after recall
 * is closed): kept in memory only, taken ONCE by the next screen that asks within {@link FLASH_MS} (that screen keeps it
 * in its own state while it shows), so it is never shown twice; stale, it is dropped (it would be about something long
 * gone).
 */
export const FLASH_MS = 10_000;

let kept: { text: string; at: number } | null = null;

export function leaveFlash(text: string, now = Date.now()): void {
  kept = { text, at: now };
}

/** The line left for this screen, taken (a second ask gets null); null if none, or if it is stale. */
export function takeFlash(now = Date.now()): string | null {
  const k = kept;
  kept = null;
  return k && now - k.at <= FLASH_MS ? k.text : null;
}
