import type { RecallAngleResponse, RecallCard, RecallCheck, RecallRating, RxVerdict } from '@skillrx/contracts';
import type { RecallRun } from './model';

/**
 * Rx in recall on the doctor's screen (boards RecallAsk, RecallChecked, RecallAngle; R1-26): typing first is optional,
 * Rx checks a typed answer and suggests a rating, and the doctor's tap is the rating. Pure: what the screen decides.
 */

export type Angle = NonNullable<RecallAngleResponse['angle']>;

/** Board rule: if Rx is slow (3 s) or down, the answer just shows with "Rx couldn't check this one". */
export const RX_WAIT_MS = 3000;
/** The longest answer the server takes (contracts: 300). */
export const ANSWER_MAX = 300;

/**
 * One card's turn with Rx: what the doctor is typing, what was sent, and Rx's check. `unchecked`: Rx was slow or down,
 * or the check could not be sent; the answer shows anyway.
 */
export interface RxTurn {
  draft: string;
  phase: 'idle' | 'checking' | 'checked' | 'unchecked';
  /** The answer as sent (shown as "You wrote …"). */
  sent: string | null;
  check: RecallCheck | null;
  /** The doctor reported this check: the link says so and is not offered again. */
  reported: boolean;
  /** Check again after Rx gave way: the answer is already showing, so "You wrote" stays while Rx checks. */
  again: boolean;
}

export const freshTurn = (): RxTurn => ({ draft: '', phase: 'idle', sent: null, check: null, reported: false, again: false });

/** Whether a typed answer is waiting: the reveal button becomes "Check my answer". */
export const hasDraft = (t: RxTurn): boolean => t.draft.trim().length > 0;

/** The card was rated Forgot earlier in this session (on this screen or before a reload): it has come back. */
export function cameBack(run: RecallRun, cardId: string): boolean {
  return run.given.some((g) => g.card.id === cardId && g.rating === 'forgot') || run.earlier.some((e) => e.cardId === cardId && e.rating === 'forgot');
}

/**
 * Worth asking the server for a new angle: a card that came back after Forgot, or a confident miss (the server decides
 * whether that miss has been shown before; it answers null at once otherwise, without asking Rx).
 */
export const angleWorthAsking = (run: RecallRun, card: RecallCard): boolean => cameBack(run, card.id) || card.origin === 'sureWrong';

export const RATING_NAME: Readonly<Record<RecallRating, string>> = { forgot: 'Forgot', hard: 'Hard', gotIt: 'Got it' };

/** Right is teal; close and not yet are amber (a miss), as on the boards. */
export const verdictTone = (v: RxVerdict): 'right' | 'miss' => (v === 'right' ? 'right' : 'miss');

export const RX_COPY = {
  label: 'Your answer · optional',
  placeholder: 'Type it',
  placeholderWeb: 'Type it and press Enter',
  explain: 'Saying it beats recognising it. Rx checks your answer against your note on this.',
  check: 'Check my answer',
  checking: 'Checking…',
  show: 'Show answer',
  justShow: 'Just show the answer',
  typedHint: 'Typed something? The button becomes Check my answer.',
  checkAgain: 'Check again',
  reported: 'Reported',
  youWrote: 'You wrote',
  couldNot: "Rx couldn't check this one.",
  whySlips: 'WHY IT SLIPS FOR YOU',
  reportCheck: 'Report this check',
  angleChip: 'Came back · new angle',
  angleKind: 'Same fact, asked differently',
  suggests: (r: RecallRating) => `Rx suggests ${RATING_NAME[r]}. You decide.`,
  angleLine: (page: string | null) => `Rx rewrote the question from your note${page ? ` (${page})` : ''} so you recall the fact, not the wording. The answer is the card's own.`,
  sideTitle: 'Rx checks, you decide',
  side: 'Answering before you look makes it stick. Rx marks it right, close or not yet, shows the page, and suggests a rating. Your tap decides.',
  sourceFoot: 'Rx checks only against this block and the card’s answer. It suggests; your tap sets when the card returns.',
} as const;

/** Resolves to the promise's value, or null once `ms` have passed or when it fails: Rx never holds the doctor up. */
export function withinWait<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    p.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      () => {
        clearTimeout(timer);
        resolve(null);
      },
    );
  });
}
