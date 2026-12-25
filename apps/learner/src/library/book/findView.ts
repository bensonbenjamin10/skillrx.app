import { type ChapterPages, findMarks, type FoundRow, type LibraryContents, type LibraryFound, type LibraryHome, type LibraryStates, type NoteState } from '@skillrx/contracts';

/**
 * Find's results as the screen lists them (boards LibFindPhone, LibFindTablet, LibFindMore, LibStates; rules 5 and
 * 11): the server's one rule (`findInLibrary`) gives the order; this names each row and groups it. Results only list:
 * nothing opens while a doctor types.
 */
type Marks = Array<[number, number]>;
export type FindRow =
  | { kind: 'note'; key: string; slug: string; title: string; marks: Marks; also: { text: string; marks: Marks } | null; line: string; short: string; state: NoteState; highYield: boolean; part: number; chapter: number }
  | { kind: 'chapter'; key: string; number: number; title: string; marks: Marks; line: string; short: string; part: number }
  | { kind: 'section'; key: string; part: number; number: number; title: string; marks: Marks; line: string }
  | { kind: 'part'; key: string; number: number };

export type FindBlock =
  | { kind: 'head'; key: string; text: string }
  | { kind: 'eyebrow'; key: string; text: string }
  | { kind: 'row'; key: string; row: FindRow }
  | { kind: 'more'; key: string; text: string; open: string };

export type StateOf = (slug: string) => { state: NoteState; minutes: number | null; minutesLeft: number | null; checksAnswered: number; checksRight: number };

/** Each group shows three rows until "Show all" (LibFindMore). */
export const FIND_EACH = 3;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const pages = (p: ChapterPages): string | null => (!p ? null : p.to === p.from ? `p ${p.from}` : p.to === null ? `pp ${p.from}–` : `pp ${p.from}–${p.to}`);

/** The doctor's state in each note, from the states read when Find opened; a note they do not hold reads as new. */
export function statesOf(states: LibraryStates | null): StateOf {
  const by = new Map((states?.notes ?? []).map((n) => [n.slug, n] as const));
  return (slug) => {
    const s = by.get(slug);
    return s ? { state: s.state, minutes: s.minutes, minutesLeft: s.minutesLeft, checksAnswered: s.checksAnswered, checksRight: s.checksRight } : { state: 'new', minutes: null, minutesLeft: null, checksAnswered: 0, checksRight: 0 };
  };
}

function noteRow(c: LibraryContents, r: Extract<FoundRow, { kind: 'note' }>, query: string, st: StateOf, withPart: boolean, withPages: boolean): FindRow {
  const note = c.notes.find((n) => n.slug === r.slug)!;
  // Found through a chapter the note covers (`coveredBy`), `r` names that chapter: the row says where the note itself
  // sits, and opens it in its own part; the "In Ch …" line names the chapter that matched.
  const ch = c.chapters.find((x) => x.number === r.chapter)!;
  const own = c.chapters.find((x) => x.number === note.chapter) ?? ch;
  const s = st(r.slug);
  const time = s.state === 'read' ? 'Read' : s.minutesLeft !== null ? `${s.minutesLeft} min left` : s.minutes !== null ? `${s.minutes} min` : null;
  const where = [withPart && own.part > 0 ? `Part ${own.part}` : null, `Ch ${own.number}`, withPages ? pages(own.pages) : null];
  const line = [...where, time].filter(Boolean).join(' · ');
  // A phone keeps one meta line (design pass M1): a page result drops its time.
  const short = withPages ? where.filter(Boolean).join(' · ') : line;
  const also = r.also !== null ? { text: `Also called ${r.also}`, marks: findMarks(r.also, query).map(([a, b]) => [a + 12, b + 12] as [number, number]) } : r.inChapter ? { text: `In Ch ${r.chapter} · ${ch.title}`, marks: findMarks(ch.title, query).map(([a, b]) => [a + `In Ch ${r.chapter} · `.length, b + `In Ch ${r.chapter} · `.length] as [number, number]) } : null;
  return { kind: 'note', key: `n-${r.slug}`, slug: r.slug, title: note.title, marks: r.also || r.inChapter ? [] : findMarks(note.title, query), also, line, short, state: s.state, highYield: note.highYield, part: own.part, chapter: own.number };
}

function chapterRow(c: LibraryContents, r: Extract<FoundRow, { kind: 'chapter' }>, query: string, withPart: boolean): FindRow {
  const ch = c.chapters.find((x) => x.number === r.chapter)!;
  const part = withPart && r.part > 0 ? `Part ${r.part}` : null;
  const line = [part, `Ch ${r.chapter}`, pages(ch.pages), 'no note yet'].filter(Boolean).join(' · ');
  // On a phone the pages stay in the chapter's card (design pass M1).
  const short = [part, `Ch ${r.chapter}`, 'no note yet'].filter(Boolean).join(' · ');
  return { kind: 'chapter', key: `c-${r.chapter}`, number: r.chapter, title: ch.title, marks: findMarks(ch.title, query), line, short, part: r.part };
}

function sectionRow(c: LibraryContents, part: number, number: number, query: string): FindRow {
  const p = c.parts.find((x) => x.number === part)!;
  const s = p.sections.find((x) => x.number === number)!;
  const notes = c.notes.filter((n) => {
    const ch = c.chapters.find((x) => x.number === n.chapter);
    return ch?.part === part && ch.section === number;
  }).length;
  const line = `Part ${part} · Section ${number} · Ch ${s.from}–${s.to} · ${plural(notes, 'note')}`;
  return { kind: 'section', key: `s-${part}-${number}`, part, number, title: s.title, marks: findMarks(s.title, query), line };
}

/**
 * The blocks of Find's card. `open` names the groups the doctor opened ("sections", "part-5", "others"). Words that
 * reach more than one part, past a handful of rows, group by part, three each; otherwise one list ("In the contents").
 */
export function findBlocks(c: LibraryContents, found: LibraryFound, query: string, st: StateOf, open: ReadonlySet<string>, inPart: number | null): FindBlock[] {
  const out: FindBlock[] = [];
  const row = (r: FindRow): FindBlock => ({ kind: 'row', key: r.key, row: r });
  const rowOf = (r: FoundRow, withPart: boolean, withPages = false) => (r.kind === 'note' ? noteRow(c, r, query, st, withPart, withPages) : chapterRow(c, r, query, withPart));
  const withPart = inPart === null;

  if (found.kind === 'part') {
    const n = found.parts[0];
    if (n === undefined) return out;
    // Inside that very part only its Sections are worth a row.
    if (n !== inPart) out.push({ kind: 'head', key: 'h-part', text: 'Part' }, row({ kind: 'part', key: `p-${n}`, number: n }));
    const secs = found.sections;
    if (secs.length) out.push({ kind: 'head', key: 'h-secs', text: `Sections in Part ${n} · ${secs.length}` }, { kind: 'more', key: 'open-part', text: 'Open Sections', open: `part-open-${n}` });
    return out;
  }
  if (found.kind === 'page') {
    if (!found.rows.length) return out;
    out.push({ kind: 'head', key: 'h-page', text: `Page ${found.page} is in` });
    for (const r of found.rows) out.push(row(rowOf(r, withPart, true)));
    return out;
  }
  for (const n of found.parts) out.push(row({ kind: 'part', key: `p-${n}`, number: n }));
  if (found.sections.length) {
    const all = open.has('sections');
    out.push({ kind: 'head', key: 'h-secs', text: `Sections · ${found.sections.length}` });
    for (const s of all ? found.sections : found.sections.slice(0, 2)) out.push(row(sectionRow(c, s.part, s.number, query)));
    if (!all && found.sections.length > 2) out.push({ kind: 'more', key: 'more-secs', text: `Show all ${found.sections.length} sections`, open: 'sections' });
  }
  const rows = found.rows;
  if (!rows.length) return out;
  const parts = [...new Set(rows.map((r) => r.part))];
  const grouped = found.kind === 'words' && parts.length > 1 && rows.length > 6;
  if (found.kind === 'number') return numberBlocks(out, rows, Number(/\d+/.exec(query)?.[0] ?? NaN), open, (r) => row(rowOf(r, withPart)));
  if (!grouped) {
    const cap = rows.length;
    out.push({ kind: 'head', key: 'h-rows', text: `In the contents · ${rows.length}` });
    for (const r of rows.slice(0, cap)) out.push(row(rowOf(r, withPart)));
    if (cap < rows.length) out.push({ kind: 'more', key: 'more-rows', text: `Show all ${rows.length}`, open: 'rows' });
    return out;
  }
  out.push({ kind: 'head', key: 'h-rows', text: `Notes and chapters · ${rows.length}` });
  const group = (p: number) => {
    const mine = rows.filter((r) => r.part === p);
    const title = c.parts.find((x) => x.number === p)?.title;
    out.push({ kind: 'eyebrow', key: `e-${p}`, text: `${p > 0 ? `Part ${p}${title ? ` · ${title}` : ''}` : 'Other chapters'} · ${mine.length}`.toUpperCase() });
    const all = open.has(`part-${p}`);
    for (const r of all ? mine : mine.slice(0, FIND_EACH)) out.push(row(rowOf(r, false)));
    if (!all && mine.length > FIND_EACH) out.push({ kind: 'more', key: `more-${p}`, text: `Show all ${mine.length} in ${p > 0 ? `Part ${p}` : 'other chapters'}`, open: `part-${p}` });
  };
  group(parts[0]!);
  const rest = parts.slice(1);
  if (open.has('others')) rest.forEach(group);
  else {
    const more = rows.filter((r) => r.part !== parts[0]).length;
    out.push({ kind: 'eyebrow', key: 'e-others', text: `${more} more in ${plural(rest.length, 'other part')}`.toUpperCase() }, { kind: 'more', key: 'more-others', text: 'Show them', open: 'others' });
  }
  return out;
}

/**
 * A number (board LibFindPortrait, rule 11): "Chapter 13" and its rows, then the chapters that begin with it as one
 * group, "Chapters 130 to 139", three rows until "Show all 10, chapters 130 to 139".
 */
function numberBlocks(out: FindBlock[], rows: FoundRow[], n: number, open: ReadonlySet<string>, block: (r: FoundRow) => FindBlock): FindBlock[] {
  const exact = rows.filter((r) => r.chapter === n);
  const rest = rows.filter((r) => r.chapter !== n);
  if (exact.length) {
    out.push({ kind: 'head', key: 'h-exact', text: `Chapter ${n}` });
    for (const r of exact) out.push(block(r));
  }
  // One group per length: "1" gives Chapters 10 to 19, then Chapters 100 to 199. A group counts and folds by chapter
  // (a chapter with two notes is still one of the ten), so the first three chapters show whole (review M1).
  for (const len of [...new Set(rest.map((r) => String(r.chapter).length))].sort((x, y) => x - y)) {
    const mine = rest.filter((r) => String(r.chapter).length === len);
    const chapters = [...new Set(mine.map((r) => r.chapter))];
    const lo = Math.min(...chapters);
    const hi = Math.max(...chapters);
    const span = lo === hi ? `chapter ${lo}` : `chapters ${lo} to ${hi}`;
    out.push({ kind: 'head', key: `h-rows-${len}`, text: span.charAt(0).toUpperCase() + span.slice(1) });
    const all = open.has(`rows-${len}`) || chapters.length <= FIND_EACH;
    const first = new Set(chapters.slice(0, FIND_EACH));
    for (const r of all ? mine : mine.filter((x) => first.has(x.chapter))) out.push(block(r));
    if (!all) out.push({ kind: 'more', key: `more-rows-${len}`, text: `Show all ${chapters.length}, ${span}`, open: `rows-${len}` });
  }
  return out;
}

/** The chapter's card from Find: the same card a part opens, built from the contents and the doctor's states. */
export function chapterOf(c: LibraryContents, number: number, st: StateOf) {
  const ch = c.chapters.find((x) => x.number === number);
  if (!ch) return null;
  const n = ch.nearest ? c.notes.find((x) => x.slug === ch.nearest) : undefined;
  const nch = n ? c.chapters.find((x) => x.number === n.chapter) : undefined;
  const nearest = n && nch ? { slug: n.slug, title: n.title, chapter: n.chapter, part: nch.part, minutes: st(n.slug).minutes ?? 0 } : null;
  return { part: ch.part, chapter: { number: ch.number, title: ch.title, pages: ch.pages, section: ch.section, notes: [], nearest } };
}

/** A book's parts counted on the device from its contents and the doctor's states: for a book whose Home is not on the page. */
export function partsIn(c: LibraryContents, st: StateOf): LibraryHome['parts'] {
  const partOf = new Map(c.chapters.map((ch) => [ch.number, ch.part] as const));
  return c.parts.map((p) => {
    const notes = c.notes.filter((n) => partOf.get(n.chapter) === p.number);
    const states = notes.map((n) => st(n.slug).state);
    const highYield = notes.filter((n) => n.highYield);
    const chapters = c.chapters.filter((ch) => ch.part === p.number);
    return {
      number: p.number,
      title: p.title,
      today: states.includes('today'),
      counts: {
        notes: notes.length,
        read: states.filter((s) => s === 'read').length,
        highYield: highYield.length,
        highYieldRead: highYield.filter((n) => st(n.slug).state === 'read').length,
        // Find lists parts under no filter, so the short ones are not counted.
        short: 0,
        shortRead: 0,
        shortHighYield: 0,
        shortHighYieldRead: 0,
        chapters: chapters.length,
        chaptersWithNotes: chapters.filter((ch) => ch.coveredBy !== null || notes.some((n) => n.chapter === ch.number)).length,
      },
    };
  });
}

/** How many results a book holds, for the line by its name: "1 note", or "4 results" when some are not notes. */
export function foundCount(found: LibraryFound): { n: number; text: string } | null {
  if (found.kind === 'empty') return null;
  if (found.kind === 'part') return { n: found.parts.length, text: plural(found.parts.length, 'result') };
  const places = found.kind === 'page' ? 0 : found.parts.length + found.sections.length;
  const n = places + found.rows.length;
  return { n, text: plural(n, places === 0 && found.rows.every((r) => r.kind === 'note') ? 'note' : 'result') };
}
