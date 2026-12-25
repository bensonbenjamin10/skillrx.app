import { z } from 'zod';
import { Slug } from './content-blocks';
import { foldForFind, foldWithMap } from './library-fold';
import type { LibraryContents } from './library-book';

/**
 * Find in the Library (boards LibFind*, rules 5 and 11): ONE pure rule, run by the app over the contents it keeps
 * (so Find answers as a doctor types, with no request) and by the admin tool on the server (so both always agree).
 *
 * What a doctor types is read in this order (after {@link foldForFind}):
 * - nothing, or one letter: `empty`.
 * - `part 5`: that part, then its sections.
 * - `p 2300`, `pp 2300`, `page 2300`: the chapter whose pages hold it (`page`).
 * - `310`, `ch 310`, `chapter 310`: the chapter with that number, then the chapters whose number starts with the
 *   digits, in order (`number`). Bare digits past the book's last chapter are read as a page.
 * - anything else is `words`: every word typed must begin a word of the thing matched. Matched are a note's title
 *   and each of its aliases, a chapter's printed name, a section's and a part's name. Answered as: the parts; the
 *   sections (book order); then rows grouped by part, the part with the most rows first (ties in book order), and
 *   inside a part best first, then by chapter number. Best first is: the note's title begins with what was typed;
 *   the title matches; an alias matches; the printed chapter name matches. A chapter with no note is found only by
 *   its printed name, so it comes after the notes found by their own names, in book order.
 *
 * A chapter with live notes is listed as those notes; a chapter with none but covered by a note of another chapter
 * (`coveredBy`) as that note, found through the chapter (`chapter` is the covered chapter, `inChapter` true); any other
 * chapter with none as itself. A note is listed once, by its best match. A chapter or note whose own
 * name matches is listed even when its section matched too; rows inside a matched section that do not match are not.
 * Grouping "three each" and "Show all" are the screen's, over these ordered rows.
 *
 * The folded names of a book are indexed once for each contents object, on its first use: hold the contents as they
 * came, never change them in place, and call `findInLibrary(contents, '')` when they arrive to pay for the index
 * before the first keystroke.
 */
export const FoundRow = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('note'),
    slug: Slug,
    chapter: z.number().int(),
    part: z.number().int(),
    /** The alias that matched, as written ("Also called AKI"); null unless the match came through an alias. */
    also: z.string().nullable(),
    /**
     * The match came through the printed chapter name and the note's own title does not show it ("In Ch 130 · …"). For
     * a note found through a chapter it covers, `chapter` and `part` are that chapter's.
     */
    inChapter: z.boolean(),
  }),
  z.object({ kind: z.literal('chapter'), chapter: z.number().int(), part: z.number().int() }),
]);
export type FoundRow = z.infer<typeof FoundRow>;

export const LibraryFound = z.object({
  kind: z.enum(['empty', 'part', 'page', 'number', 'words']),
  /** The page asked for (`page` only). */
  page: z.number().int().nullable(),
  /** Part numbers, in book order. */
  parts: z.array(z.number().int()),
  sections: z.array(z.object({ part: z.number().int(), number: z.number().int() })),
  rows: z.array(FoundRow),
});
export type LibraryFound = z.infer<typeof LibraryFound>;

export interface FindOptions {
  /** Find inside one part (the field opened from a part's head): only that part's sections and rows. */
  part?: number;
}

type Ask = { kind: 'empty' } | { kind: 'part'; n: number } | { kind: 'page'; n: number } | { kind: 'number'; n: number; bare: boolean } | { kind: 'words'; text: string; words: string[] };

/** Longer than any chapter or page number: such digits are not a number a book has. */
const MAX_DIGITS = 6;

function ask(query: string): Ask {
  const text = foldForFind(query);
  const m = /^(?:(part|pp|page|p|chapter|ch) ?)?(\d+)$/.exec(text);
  if (m) {
    if (m[2]!.length > MAX_DIGITS) return { kind: 'empty' };
    const n = Number(m[2]);
    if (m[1] === 'part') return { kind: 'part', n };
    if (m[1] === 'p' || m[1] === 'pp' || m[1] === 'page') return { kind: 'page', n };
    return { kind: 'number', n, bare: m[1] === undefined };
  }
  if (text.length < 2) return { kind: 'empty' };
  return { kind: 'words', text, words: text.split(' ') };
}

interface Name {
  text: string;
  words: string[];
}
interface NoteIx {
  slug: string;
  chapter: number;
  part: number;
  seq: number;
  title: Name;
  aliases: Array<{ as: string } & Name>;
}
interface ChapterIx {
  number: number;
  part: number;
  section: number | null;
  /** Null: the book's pages are not checked, so no page finds this chapter. */
  from: number | null;
  /** Null: the last page is not known (the book's last chapter), so it holds every page from its first. */
  to: number | null;
  title: Name;
  notes: NoteIx[];
  /** The note of another chapter that covers this one, when it has none of its own. */
  covered: NoteIx | null;
}
interface Index {
  last: number;
  chapters: ChapterIx[];
  parts: Array<{ number: number; title: Name }>;
  sections: Array<{ part: number; number: number; title: Name }>;
}

const name = (s: string): Name => {
  const text = foldForFind(s);
  return { text, words: text === '' ? [] : text.split(' ') };
};

/** Built once for each contents object the app holds (a keystroke folds only itself). */
const indexes = new WeakMap<LibraryContents, Index>();
function indexOf(contents: LibraryContents): Index {
  const had = indexes.get(contents);
  if (had) return had;
  const chapters: ChapterIx[] = contents.chapters.map((c) => ({ number: c.number, part: c.part, section: c.section, from: c.pages?.from ?? null, to: c.pages?.to ?? null, title: name(c.title), notes: [], covered: null }));
  const byNumber = new Map(chapters.map((c) => [c.number, c] as const));
  contents.notes.forEach((n, seq) => {
    const c = byNumber.get(n.chapter);
    if (!c) return; // a note of a chapter the contents do not hold cannot be placed; the server never sends one
    c.notes.push({ slug: n.slug, chapter: n.chapter, part: c.part, seq, title: name(n.title), aliases: n.aliases.map((as) => ({ as, ...name(as) })) });
  });
  const notes = new Map(chapters.flatMap((c) => c.notes.map((n) => [n.slug, n] as const)));
  contents.chapters.forEach((c, i) => {
    const by = c.coveredBy ? notes.get(c.coveredBy) : undefined;
    if (by && !chapters[i]!.notes.length) chapters[i]!.covered = by;
  });
  const index: Index = {
    last: chapters.reduce((m, c) => Math.max(m, c.number), 0),
    chapters,
    parts: contents.parts.map((p) => ({ number: p.number, title: name(p.title) })),
    sections: contents.parts.flatMap((p) => p.sections.map((s) => ({ part: p.number, number: s.number, title: name(s.title) }))),
  };
  indexes.set(contents, index);
  return index;
}

/** Every word typed begins a word of the name. */
const matches = (n: Name, words: string[]): boolean => words.every((w) => n.words.some((x) => x.startsWith(w)));

const nothing = (kind: LibraryFound['kind'], page: number | null = null): LibraryFound => ({ kind, page, parts: [], sections: [], rows: [] });

/** A chapter as rows: its notes; the note that covers it, found through it; or itself. */
const rowsOf = (c: ChapterIx): FoundRow[] =>
  c.notes.length
    ? c.notes.map((n) => ({ kind: 'note', slug: n.slug, chapter: c.number, part: c.part, also: null, inChapter: false }))
    : c.covered
      ? [{ kind: 'note', slug: c.covered.slug, chapter: c.number, part: c.part, also: null, inChapter: true }]
      : [{ kind: 'chapter', chapter: c.number, part: c.part }];

/** Each note once, where it first comes. */
const onceEach = (rows: FoundRow[]): FoundRow[] => {
  const seen = new Set<string>();
  return rows.filter((r) => r.kind !== 'note' || (!seen.has(r.slug) && !!seen.add(r.slug)));
};

function byWords(ix: Index, text: string, words: string[], inPart: (part: number) => boolean, limited: boolean): LibraryFound {
  type Ranked = { row: FoundRow; rank: number; chapter: number; seq: number; part: number };
  const found: Ranked[] = [];
  const put = (part: number, r: Omit<Ranked, 'part'>) => found.push({ ...r, part });

  for (const c of ix.chapters) {
    if (!inPart(c.part)) continue;
    const chapterMatches = matches(c.title, words);
    // Found through the printed chapter name: after every note found by its own names, in book order.
    const byChapter = 3;
    if (!c.notes.length) {
      if (chapterMatches) put(c.part, { row: rowsOf(c)[0]!, rank: byChapter, chapter: c.number, seq: c.covered?.seq ?? 0 });
      continue;
    }
    for (const n of c.notes) {
      const base = { kind: 'note' as const, slug: n.slug, chapter: c.number, part: c.part };
      const alias = n.aliases.find((a) => matches(a, words));
      if (matches(n.title, words)) put(c.part, { row: { ...base, also: null, inChapter: false }, rank: n.title.text.startsWith(text) ? 0 : 1, chapter: c.number, seq: n.seq });
      else if (alias) put(c.part, { row: { ...base, also: alias.as, inChapter: false }, rank: 2, chapter: c.number, seq: n.seq });
      else if (chapterMatches) put(c.part, { row: { ...base, also: null, inChapter: true }, rank: byChapter, chapter: c.number, seq: n.seq });
    }
  }

  // A note found more than once (by its own names and through a chapter it covers) keeps its best match.
  const best = new Map<string, Ranked>();
  for (const r of found) {
    if (r.row.kind !== 'note') continue;
    const had = best.get(r.row.slug);
    if (!had || r.rank < had.rank) best.set(r.row.slug, r);
  }
  const groups = new Map<number, Ranked[]>();
  for (const r of found) if (r.row.kind !== 'note' || best.get(r.row.slug) === r) (groups.get(r.part) ?? groups.set(r.part, []).get(r.part)!).push(r);

  // The part with the most rows first; ties in book order, the chapters with no part (0) last.
  const bookOrder = (a: number, b: number) => (a === 0 ? 1 : b === 0 ? -1 : a - b);
  const rows = [...groups.entries()]
    .sort(([a, x], [b, y]) => y.length - x.length || bookOrder(a, b))
    .flatMap(([, g]) => g.sort((x, y) => x.rank - y.rank || x.chapter - y.chapter || x.seq - y.seq).map((r) => r.row));

  return {
    kind: 'words',
    page: null,
    parts: limited ? [] : ix.parts.filter((p) => matches(p.title, words)).map((p) => p.number),
    sections: ix.sections.filter((s) => inPart(s.part) && matches(s.title, words)).map((s) => ({ part: s.part, number: s.number })),
    rows,
  };
}

export function findInLibrary(contents: LibraryContents, query: string, options: FindOptions = {}): LibraryFound {
  const ix = indexOf(contents);
  const limited = options.part !== undefined;
  const inPart = (part: number) => !limited || part === options.part;
  let a = ask(query);
  if (a.kind === 'number' && a.bare && a.n > ix.last) a = { kind: 'page', n: a.n };

  switch (a.kind) {
    case 'empty':
      return nothing('empty');
    case 'part': {
      const n = a.n;
      if (!inPart(n) || !ix.parts.some((p) => p.number === n)) return nothing('part');
      return { kind: 'part', page: null, parts: [n], sections: ix.sections.filter((s) => s.part === n).map((s) => ({ part: s.part, number: s.number })), rows: [] };
    }
    case 'page': {
      const page = a.n;
      const holds = ix.chapters.filter((c) => inPart(c.part) && c.from !== null && c.from <= page && (c.to === null || page <= c.to));
      return { ...nothing('page', page), rows: onceEach(holds.flatMap(rowsOf)) };
    }
    case 'number': {
      const digits = String(a.n);
      const exact = ix.chapters.filter((c) => inPart(c.part) && c.number === a.n);
      const starts = ix.chapters.filter((c) => inPart(c.part) && c.number !== a.n && String(c.number).startsWith(digits)).sort((x, y) => x.number - y.number);
      return { ...nothing('number'), rows: onceEach([...exact, ...starts].flatMap(rowsOf)) };
    }
    case 'words':
      return byWords(ix, a.text, a.words, inPart, limited);
  }
}

/**
 * Where what was typed shows in a name as printed, as `[from, to)` ranges of the ORIGINAL string in order: for each
 * word typed, the start of the first word it begins ("infection" marks "Infection" in "Infections"; "alzheimers"
 * marks "Alzheimer’s"). Empty when the query is a number, a page or a part, or the name does not match.
 */
export function findMarks(text: string, query: string): Array<[number, number]> {
  const a = ask(query);
  if (a.kind !== 'words') return [];
  const folded = foldWithMap(text);
  const starts: number[] = [];
  for (let i = 0; i < folded.text.length; i++) if (i === 0 || folded.text[i - 1] === ' ') starts.push(i);
  const marks: Array<[number, number]> = [];
  for (const w of new Set(a.words)) {
    const s = starts.find((i) => folded.text.startsWith(w, i));
    if (s === undefined) return [];
    marks.push([folded.at[s]!, folded.end[s + w.length - 1]!]);
  }
  marks.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  // Two words typed can begin the same word ("inf infection"): one mark, the longer.
  return marks.reduce<Array<[number, number]>>((out, m) => {
    const last = out[out.length - 1];
    if (last && m[0] < last[1]) last[1] = Math.max(last[1], m[1]);
    else out.push([m[0], m[1]]);
    return out;
  }, []);
}

/**
 * For each chapter with no live note, the chapter whose note a doctor is sent to instead (rule 4, "no dead ends"):
 * the nearest chapter by number in the SAME part that has a live note (the one before wins a tie); if the part has
 * none, the nearest in the book; null when the book has none. Chapters that have notes are not in the answer.
 */
export function nearestChapters(chapters: ReadonlyArray<{ number: number; part: number }>, withNotes: ReadonlySet<number>): Map<number, number | null> {
  const lit = chapters.filter((c) => withNotes.has(c.number));
  const nearest = (from: number, among: typeof lit): number | null =>
    among.reduce<number | null>((best, c) => {
      if (best === null) return c.number;
      const d = Math.abs(c.number - from) - Math.abs(best - from);
      return d < 0 || (d === 0 && c.number < best) ? c.number : best;
    }, null);
  const out = new Map<number, number | null>();
  for (const c of chapters) {
    if (withNotes.has(c.number)) continue;
    out.set(c.number, nearest(c.number, lit.filter((x) => x.part === c.part)) ?? nearest(c.number, lit));
  }
  return out;
}

/**
 * The note a chapter with no live note sends a doctor to (`nearest` in the contents and on a part's chapter): the
 * nearest chapter by {@link nearestChapters}, and of its notes the one closest in reading order: its LAST note when
 * that chapter comes before, its FIRST when it comes after. `notes` are in book order. Null when the book has none.
 */
export function nearestNotes(chapters: ReadonlyArray<{ number: number; part: number }>, notes: ReadonlyArray<{ slug: string; chapter: number }>): Map<number, string | null> {
  const first = new Map<number, string>();
  const last = new Map<number, string>();
  for (const n of notes) {
    if (!first.has(n.chapter)) first.set(n.chapter, n.slug);
    last.set(n.chapter, n.slug);
  }
  const out = new Map<number, string | null>();
  for (const [chapter, to] of nearestChapters(chapters, new Set(first.keys()))) out.set(chapter, to === null ? null : (to < chapter ? last : first).get(to)!);
  return out;
}
