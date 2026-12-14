import type { ConceptPeek, ConceptStanding } from '@skillrx/contracts';

/** How a link is drawn: a dotted grey underline, or (missed in two questions or more) a double underline and an amber dot. */
export type LinkLook = 'link' | 'missed';

/** Two misses or more is a missed concept (the design thread's reading 3, 14 Dec): one miss reads as the plain record. */
export const MISSED_FROM = 2;

/** A concept no standing has arrived for yet (the note read came first, or the server sends none): new to her, open to her. */
export const NEW_STANDING = (slug: string): ConceptStanding => ({ slug, missed: 0, right: 0, carded: false, homeInYourBook: true, opensNow: true });

export const linkLook = (s: ConceptStanding | undefined): LinkLook => (s && s.missed >= MISSED_FROM ? 'missed' : 'link');

/**
 * Whether a concept's words in this note are a link at all (D-77, Benson 14 Dec 2026): a concept with no live home is
 * not in the note read, and one whose home is outside her book reads as plain text too (no underline, no peek, no Save
 * as card) until the note is in her book again. Its home in this note is always a link. With no standing for it (her
 * state could not be read) a home in another note is plain text: a link that might lead nowhere is worse than none.
 */
export function linkLookFor(p: ConceptPeek | undefined, s: ConceptStanding | undefined): LinkLook | null {
  if (!p) return null;
  if (p.here) return linkLook(s);
  return s?.homeInYourBook ? linkLook(s) : null;
}

/**
 * The card's record line (board LinkStates): "Missed in 2 questions" beside an amber dot from two misses; else, once she
 * has answered a question on it, "3 of 4 right so far" in grey (`right`, with the board's tick, when none was missed;
 * `mixed` without it: a tick beside "0 of 1" would say the wrong thing); nothing while it is new to her.
 */
export function recordLine(s: ConceptStanding): { look: 'missed' | 'right' | 'mixed'; text: string } | null {
  if (s.missed >= MISSED_FROM) return { look: 'missed', text: `Missed in ${s.missed} questions` };
  const tried = s.missed + s.right;
  return tried > 0 ? { look: s.missed === 0 ? 'right' : 'mixed', text: `${s.right} of ${tried} right so far` } : null;
}

/** "Taught in" names the home note and its section ("Infective endocarditis › India vs the textbook"). */
export const taughtIn = (p: ConceptPeek): string => (p.home.section ? `${p.home.title} › ${p.home.section}` : p.home.title);

/**
 * The card's second button and the line under the buttons, by the order of the boards: the home in this note is always
 * reachable ("Go to section"), unless today's free reading cut this note before it (`pastCut`); a note not in her book has no second button; offline, a note not on this device cannot open;
 * past today's free reading it "Opens tomorrow" with a way to the plans. `caption` is the phone sheet's line ("You'll
 * come back to this spot." when nothing stops her); the wide card shows only a caption that explains a stop.
 */
export type SecondButton = { kind: 'go' | 'open' } | { kind: 'tomorrow' } | { kind: 'offline' } | { kind: 'none' };

export function secondButton(p: ConceptPeek, s: ConceptStanding, online: boolean, pastCut = false): SecondButton {
  if (p.here) return pastCut ? { kind: 'tomorrow' } : { kind: 'go' };
  if (!s.homeInYourBook) return { kind: 'none' };
  if (!s.opensNow) return { kind: 'tomorrow' };
  if (!online) return { kind: 'offline' };
  return { kind: 'open' };
}

export const COMES_BACK = 'You’ll come back to this spot.';

export function captionOf(b: SecondButton): { text: string; stop: boolean } {
  switch (b.kind) {
    case 'none':
      return { text: 'The note that teaches this isn’t in your book.', stop: true };
    case 'tomorrow':
      return { text: 'Free reading is used for today.', stop: true };
    case 'offline':
      return { text: 'You’re offline, and that note isn’t on this device yet.', stop: true };
    default:
      return { text: COMES_BACK, stop: false };
  }
}

export const secondLabel = (b: SecondButton): string | null =>
  b.kind === 'go' ? 'Go to section' : b.kind === 'open' || b.kind === 'offline' ? 'Open in note' : b.kind === 'tomorrow' ? 'Opens tomorrow' : null;

/** The web card's key line (board LinkPeekWeb): B while the card can be saved, O only when its button can be used. */
export function keyLine(b: SecondButton, canSave = false): string {
  const o = b.kind === 'open' ? ' · O open in note' : b.kind === 'go' ? ' · O go to section' : '';
  return `Tab next link · Enter open · Esc close${canSave ? ' · B save as card' : ''}${o}`;
}
