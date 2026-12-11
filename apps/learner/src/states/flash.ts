/**
 * A line one screen leaves for the next one to show as a toast ("3 rated. The rest wait on Today." after recall is
 * closed): kept in memory only, shown by the next screen that asks within {@link FLASH_MS}, and gone once that toast
 * has gone by (`flashShown`) or the time is up (it would be about something long gone). It is not taken on the first
 * ask, so a screen that is drawn again while it shows (a remount on the way back) still shows it.
 */
export const FLASH_MS = 10_000;

let kept: { text: string; at: number } | null = null;

export function leaveFlash(text: string, now = Date.now()): void {
  kept = { text, at: now };
}

/** The line left for this screen; null if none, or if it is stale. */
export function takeFlash(now = Date.now()): string | null {
  if (kept && now - kept.at > FLASH_MS) kept = null;
  return kept?.text ?? null;
}

/** The toast showing `text` has gone by: the line is spent (a newer line is kept). */
export function flashShown(text: string): void {
  if (kept?.text === text) kept = null;
}
