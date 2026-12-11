/** Recall's words that more than one part of the screen says. */

/** "3 ratings waiting to sync" (board "States", as the reader's answers). */
export const waitingRatings = (n: number): string => `${n} ${n === 1 ? 'rating' : 'ratings'} waiting to sync`;

/** Nothing due today (the empty state). */
export const NOTHING_DUE = {
  title: 'Nothing to recall today.',
  body: 'Cards come back on the day they are due. Finish a topic, or miss or guess a quick check, and its cards join a later recall.',
} as const;

/** Offline while rating: ratings are kept on the device. */
export const OFFLINE_RATING = "Your ratings are kept on this device and sent by themselves when you're back.";
