import { SEARCH_QUERY_MIN, type RxAnswer, type RxSource } from '@skillrx/contracts';
import { answered, headerLine, pending, SAYS, type ComposerState, type Thread, type Turn, type TurnView } from '../conversation';

/**
 * Ask Rx opened from Search, with no note behind it (boards AskSearch*, design/reviews/ask-rx-from-search/spec.md,
 * Decision Log D-76: Rx answers a search when she taps). Pure; `useSearchRx` keeps it and talks to the server. The
 * first turn is Search's short answer: her searched words, asked of all her notes. Every follow-up names the last
 * answered ask as its parent, as in the reader.
 */
export interface SearchThread extends Thread {
  /** The searched words the first turn asks. A new search is a new thread. */
  query: string;
}

export const searchThread = (query: string): SearchThread => ({ query, turns: [], draft: '', spent: false });

/** How a turn ends here. With no note there is nothing to change or to lose: every answer that did not arrive is "busy" (rule 23). */
export type SearchView = Exclude<TurnView, 'changed' | 'gone'>;

export function searchViewOf(t: Turn): SearchView {
  if (t.failure) return t.failure === 'limit' ? 'limit' : 'busy';
  const a = t.ask;
  if (!a || a.state === 'reading') return 'reading';
  if (a.state === 'unavailable') return 'busy';
  return a.state === 'notInNote' ? 'notInNote' : 'answer';
}

/**
 * The composer: off while Rx reads, after a failed turn (holding its question), when the day is used or she is
 * offline, and on a thread with nothing to follow up (a new search's, until its short answer comes).
 */
export function searchComposerOf(c: SearchThread, online: boolean): ComposerState {
  const last = c.turns[c.turns.length - 1];
  const view = last ? searchViewOf(last) : null;
  const kept = view === 'busy' || view === 'limit';
  return {
    value: kept ? last!.question : c.draft,
    disabled: !online || kept || view === 'reading' || c.spent || !canFollowUp(c),
    placeholder: 'Ask a follow-up…',
  };
}

/** The header's line, in words: "Answers only from your notes", or what Rx reads now. */
export const searchHeaderLine = (c: SearchThread, now: number): string => headerLine(c, now, 0, true);

/** What a screen reader is told as the thread moves: what Rx reads, then how the turn ended. */
export function searchSpoken(c: SearchThread, now: number): string {
  const last = c.turns[c.turns.length - 1];
  if (!last) return c.spent ? SAYS.limit : '';
  if (pending(last)) return searchHeaderLine(c, now);
  const view = searchViewOf(last);
  if (view === 'answer') return last.ask!.answer?.lead ?? '';
  if (view === 'notInNote') return last.ask!.notInNote?.missing ?? '';
  return SAYS[view as 'busy' | 'limit'];
}

/** The short answer's slot in Search's results (board AskSearchTap, steps 1 to 5). */
export type SearchRowState = 'none' | 'ask' | 'reading' | 'answer' | 'notInNote' | 'failed' | 'spent';

/**
 * What the slot shows. `left`: answers left today (`GET /v1/rx/today`), null until known (the row is offered: the
 * server says if the day is used). The day used: a line in place of the row, unless the short answer already came.
 * Words too short to search: nothing.
 */
export function rowOf(c: SearchThread, left: number | null): SearchRowState {
  const first = c.turns[0];
  if (c.query.trim().length < SEARCH_QUERY_MIN) return 'none';
  if (!first) return left === 0 || c.spent ? 'spent' : 'ask';
  const view = searchViewOf(first);
  if (view === 'reading' || view === 'answer' || view === 'notInNote') return view;
  return view === 'limit' || left === 0 ? 'spent' : 'failed';
}

/** Words of the slot that never change (board AskSearchTap; SearchStartPhone's line). */
export const SEARCH_RX = {
  ask: (q: string) => `Ask Rx about “${q}”`,
  reading: 'Rx is reading your notes…',
  failed: 'Rx couldn’t sum this up just now. Tap to try again.',
  spent: SAYS.limit,
  only: 'Only from your notes. Tap a section to open it.',
  followUp: 'Ask Rx a follow-up',
  from: 'From your search',
  start: 'Ask Rx to sum up what you find. It names each section it used.',
} as const;

/** One group of sources: a note and the sections of it Rx used, in the order Rx used them (rule 14). */
export interface SourceGroup {
  topic: RxSource['topic'];
  sources: RxSource[];
}

export function sourceGroups(sources: readonly RxSource[]): SourceGroup[] {
  const out: SourceGroup[] = [];
  for (const s of sources) {
    const g = out.find((x) => x.topic.slug === s.topic.slug);
    if (g) g.sources.push(s);
    else out.push({ topic: s.topic, sources: [s] });
  }
  return out;
}

/** The short answer's card in Search: the lead and the answer's lines run on as one paragraph (a table is left to the layer). */
export function cardText(a: RxAnswer): string {
  const lines = a.parts.flatMap((p) => (p.type === 'text' || p.type === 'point' ? [p.text.trim()] : [])).filter(Boolean);
  return [a.lead.trim(), ...lines].filter(Boolean).join(' ');
}

/** Her searched words in `text`, as `[from, to)` ranges in order, for the yellow marks (words shorter than 2 are left out). */
export function wordMarks(text: string, query: string): Array<[number, number]> {
  const words = [...new Set(query.split(/\s+/).filter((w) => w.length >= 2))];
  const hits: Array<[number, number]> = [];
  // Matched in the text itself, whatever the case, so a letter that changes length when lower-cased moves no mark.
  for (const w of words) for (const m of text.matchAll(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu'))) hits.push([m.index, m.index + m[0].length]);
  hits.sort((x, y) => x[0] - y[0] || y[1] - x[1]);
  const out: Array<[number, number]> = [];
  for (const h of hits) {
    const prev = out[out.length - 1];
    if (prev && h[0] <= prev[1]) prev[1] = Math.max(prev[1], h[1]);
    else out.push([h[0], h[1]]);
  }
  return out;
}

/** Whether a follow-up can be offered: Rx answered the short answer, or said what the notes do not give. */
export const canFollowUp = (c: SearchThread): boolean => c.turns.some(answered);
