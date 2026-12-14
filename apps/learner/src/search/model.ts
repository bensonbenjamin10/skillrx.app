import type { MatchRange, SearchNoteHit, SearchQuestionHit, SearchResponse, SearchSavedHit } from '@skillrx/contracts';

/** The four chips of Search (boards SearchStartPhone, SearchResults*): every scope the doctor can pick. */
export const SEARCH_SCOPES = ['all', 'notes', 'questions', 'saved'] as const;
export type SearchPick = (typeof SEARCH_SCOPES)[number];
export const SCOPE_LABEL: Record<SearchPick, string> = { all: 'All', notes: 'Notes', questions: 'Questions', saved: 'Saved' };

/** A scope from the page's URL; anything else is All. */
export const scopeFrom = (raw: unknown): SearchPick => (SEARCH_SCOPES as readonly unknown[]).includes(raw) ? (raw as SearchPick) : 'all';

/** What a passage is, in the board's kicker: a callout by its name, any other part of a note is a "Section". */
const KIND: Record<string, string> = { pearl: 'Pearl', trap: 'Trap', india: 'India', mnemonic: 'Mnemonic' };

/** One result as the list draws it. `note` rows open the section; `question` rows open the note at the question. */
export interface SearchRow {
  key: string;
  kind: 'note' | 'question';
  /** "Section · Fever of unknown origin", "Trap · Fever of unknown origin", "Question · Fever of unknown origin". */
  kicker: string;
  /** The section's own name (its last step), or null (a question's stem is its text). */
  title: string | null;
  excerpt: string;
  matches: MatchRange[];
  slug: string;
  topicTitle: string;
  /** The block to open the reader at. */
  block: string | null;
}

/** "Diagnosis › Duke criteria" → "Duke criteria". */
const lastStep = (section: string | null): string | null => {
  if (!section) return null;
  const steps = section.split('›').map((s) => s.trim()).filter(Boolean);
  return steps[steps.length - 1] ?? null;
};

export function noteRow(h: SearchNoteHit): SearchRow {
  return {
    key: `n:${h.topic.slug}:${h.anchor.block}:${h.anchor.part ?? ''}`,
    kind: 'note',
    kicker: `${KIND[h.blockType] ?? 'Section'} · ${h.topic.title}`,
    title: lastStep(h.section) ?? h.topic.title,
    excerpt: h.excerpt,
    matches: h.matches,
    slug: h.topic.slug,
    topicTitle: h.topic.title,
    block: h.anchor.block,
  };
}

export function questionRow(h: SearchQuestionHit): SearchRow {
  return {
    key: `q:${h.topic.slug}:${h.questionId}`,
    kind: 'question',
    kicker: `Question · ${h.topic.title}`,
    title: null,
    excerpt: h.excerpt,
    matches: h.matches,
    slug: h.topic.slug,
    topicTitle: h.topic.title,
    block: h.block,
  };
}

const savedRow = (h: SearchSavedHit): SearchRow => (h.kind === 'note' ? noteRow(h) : questionRow(h));

/** What one answer of the server holds for a scope, in the list's order, and the cursor of its next page (null: no more). */
export interface SearchPage {
  rows: SearchRow[];
  next: string | null;
  /** Every section the scope asked for said `unavailable`: the search could not run. */
  unavailable: boolean;
  /** Saved: one kind could not be searched, so the list may be short. */
  partial: boolean;
  /** All: Notes or Questions holds more than All shows ("More in Notes ›"). */
  more: { notes: boolean; questions: boolean };
}

/**
 * All shows the notes, then the questions (the server previews each, best first); one scope shows its own list.
 * A section that is `unavailable` beside one that answered leaves the other standing (each section stands alone).
 */
export function pageOf(r: SearchResponse, scope: SearchPick): SearchPage {
  if (scope === 'saved') {
    const s = r.saved;
    return { rows: s ? s.items.map(savedRow) : [], next: s?.next ?? null, unavailable: !s || s.state === 'unavailable', partial: !!s?.partial, more: { notes: false, questions: false } };
  }
  const notes = scope === 'questions' ? null : r.notes;
  const questions = scope === 'notes' ? null : r.questions;
  const parts = [notes, questions].filter((x) => !!x);
  return {
    rows: [...(notes?.items.map(noteRow) ?? []), ...(questions?.items.map(questionRow) ?? [])],
    // All previews: "more" lives in the scopes, not in a cursor of All.
    next: scope === 'all' ? null : (notes ?? questions)?.next ?? null,
    unavailable: parts.length > 0 && parts.every((p) => p.state === 'unavailable'),
    partial: false,
    more: { notes: scope === 'all' && !!notes?.next, questions: scope === 'all' && !!questions?.next },
  };
}

/** Appends a further page, skipping a row the list already holds. */
export function morePage(had: SearchPage, next: SearchPage): SearchPage {
  const seen = new Set(had.rows.map((r) => r.key));
  return { ...next, rows: [...had.rows, ...next.rows.filter((r) => !seen.has(r.key))] };
}

/** "Results · 4", "Results · 10+" while more can be loaded, or All shows less than a scope holds. */
export const resultsHead = (p: SearchPage): string => `Results · ${p.rows.length}${p.next || p.more.notes || p.more.questions ? '+' : ''}`;

/** The words as the search sends them: trimmed, single spaces. Below two characters there is nothing to search. */
export const searchWords = (q: string): string => q.replace(/\s+/g, ' ').trim();
