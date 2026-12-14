import type { TodayListening } from '@skillrx/contracts';

/**
 * Today's "Resume listening" (R1-163; R1-25 P7; board ListenStates2 "Resume: … and on Today"): the line under the day's
 * session, from the server's `listening`. Today has no minutes left of that note, so the line names the note and the
 * section instead of the board's "· 6 min left"; `at` is never shown (a listen-made place can carry the 1970 epoch).
 * Put away (✕) for this visit of the app, by note and place: a new place brings it back. Pure, but for that one set.
 */
export interface ListeningLine {
  key: string;
  slug: string;
  sub: string;
  label: string;
  /** The section she stopped in, for the line under the session card's "Resume listening". */
  section: string;
}

const putAway = new Set<string>();
const keyOf = (l: TodayListening): string => `${l.slug}#${l.sectionId}#${l.sentenceId ?? ''}`;

/** The line to show, or null (Listen off in this build, nothing to resume, or put away). */
export function listeningLine(l: TodayListening | null | undefined, on: boolean): ListeningLine | null {
  if (!on || !l || putAway.has(keyOf(l))) return null;
  const sub = l.sectionTitle && l.sectionTitle !== l.title ? `${l.title} · ${l.sectionTitle}` : l.title;
  return { key: keyOf(l), slug: l.slug, sub, label: `Resume listening from ${l.sectionTitle || 'the start'}, ${l.title}`, section: l.sectionTitle || 'From the start' };
}

/**
 * One note, one door (design ruling on Today, 15 Dec): when the listening note is today's session topic and Start opens
 * that note (recall is not leading), the session card's Start becomes "Resume listening" with the section under it,
 * and the separate card goes. Today has no minutes left of the note (the server sends none with the place), so the line
 * is the section alone, without "· N min left". Null: both cards stay as built (another note, recall first, nothing to
 * resume, or Listen off).
 */
export function foldedListening(line: ListeningLine | null, session: { topic: { slug: string }; recall?: unknown } | null | undefined): ListeningLine | null {
  return line && session && !session.recall && session.topic.slug === line.slug ? line : null;
}

export const putListeningAway = (key: string): void => void putAway.add(key);
