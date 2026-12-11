/**
 * The words of the shared states (board "States"), in one place so a screen cannot drift from the board. Where the
 * board's words promise more than release 1 does, the promise is narrowed and the change noted in docs/ledger/R1-11.md.
 */
/**
 * One offline state on every screen and platform (fit-and-finish review, round 1): "You're offline", "Check your
 * connection. Nothing you've done is lost.", "Try again". A call that got no answer and a device with no network read
 * the same, because the doctor's next step is the same.
 */
export const OFFLINE_COPY = {
  title: "You're offline",
  body: "Check your connection. Nothing you've done is lost.",
  action: 'Try again',
} as const;
export const OFFLINE_TITLE = OFFLINE_COPY.title;

/**
 * Offline while reading (board: "You're offline. Today's topic and cards are saved on this device."). The open note is
 * held in memory, not yet stored for a cold start (R1-04: reading the last note offline is not built), so it says the
 * note stays open rather than that it is saved.
 */
export const OFFLINE_READING = {
  title: OFFLINE_TITLE,
  body: "This note stays open. Your answers sync when you're back; explanations need a connection.",
} as const;

/** Offline on Today with a plan already on screen. */
export const OFFLINE_TODAY = {
  title: OFFLINE_TITLE,
  body: "This is the plan you last loaded. Nothing you've done is lost; Today updates when you're back.",
} as const;

/** "3 answers waiting to sync" (board "States", Offline · reading). */
export const waitingLabel = (n: number): string => `${n} ${n === 1 ? 'answer' : 'answers'} waiting to sync`;
