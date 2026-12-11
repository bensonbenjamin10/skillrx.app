/** Recall's words that more than one part of the screen says. */

/** "3 ratings waiting to sync" (board "States", as the reader's answers). */
export const waitingRatings = (n: number): string => `${n} ${n === 1 ? 'rating' : 'ratings'} waiting to sync`;

/** Nothing due today (the empty state). */
export const NOTHING_DUE = {
  title: 'Nothing to recall today',
  body: 'Cards come back on the day they are due. Finish a topic, or miss or guess a quick check, and its cards join a later recall.',
} as const;

/** Recall opened again after today's session was finished: an empty state, not the done screen a second time. */
export const RECALL_ALREADY_DONE = (rated: number) => ({
  title: "Today’s recall is done",
  body: `You rated ${rated} ${rated === 1 ? 'card' : 'cards'} today. The next ones come back on their day.`,
});

/** Offline while rating: ratings are kept on the device. */
export const OFFLINE_RATING = "Your ratings are kept on this device and sent by themselves when you’re back.";

/**
 * The toast on Today after recall is closed mid-session (board "Recall" revision 2, fix 7): nothing is lost. `rated` is
 * the cards rated (a card asked again counts once).
 */
export const closedLine = (rated: number): string => `${rated} rated. The rest wait on Today.`;

/** The ⋯ menu's answers (fix 5). */
export const CARD_MENU = {
  aside: "Set aside. It won’t come back in recall.",
  asideFailed: "Couldn’t set the card aside. Try again.",
  backFailed: "Couldn’t take the card back. It stays set aside.",
  reported: "Reported. Thanks: we’ll check this card.",
  reportedCheck: "Reported. Thanks: we’ll look at Rx’s check.",
  reportFailed: "Couldn’t send the report. Try again.",
  reportLimited: "You’ve reported a lot today. Try again tomorrow.",
} as const;
