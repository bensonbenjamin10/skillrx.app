import {
  type BookContentsFile,
  CONTENTS_PREVIEW_ROWS,
  type ContentsChapterChange,
  type ContentsChapterState,
  contentsChapters,
  type ContentsImportCounts,
  type ContentsWarning,
} from '@skillrx/contracts';

/**
 * The import of a book's contents file, decided here and nowhere else (R1-94): what is stored, what the file says,
 * and the difference. Pure, so the preview and the import cannot disagree: both run {@link planImport} over the same
 * two things, and the import runs it again under the book's lock.
 */
export interface StoredChapter extends ContentsChapterState {
  number: number;
}

/** A book's contents as the database holds them. */
export interface StoredContents {
  parts: Array<{ number: number; title: string }>;
  sections: Array<{ part: number; number: number; title: string }>;
  chapters: StoredChapter[];
}

/** A note as it hangs off a chapter now: the live version or the draft, with what it was written under. */
export interface StoredNote {
  slug: string;
  chapter: number;
  kind: 'live' | 'draft';
  chapterTitle: string;
  pageFrom: number;
  pageTo: number | null;
  /** Other chapters this version covers (`topic.alsoCovers`); empty when none. Not part of the import's base. */
  alsoCovers: number[];
}

export interface ImportPlan {
  parts: { add: Array<{ number: number; title: string }>; rename: Array<{ number: number; title: string; was: string }> };
  sections: { add: Array<{ part: number; number: number; title: string }>; rename: Array<{ part: number; number: number; title: string; was: string }> };
  chapters: { add: StoredChapter[]; change: Array<{ before: StoredChapter; after: StoredChapter }> };
  /** Stored and not in the file: they stay. */
  kept: { parts: number[]; sections: Array<{ part: number; number: number }>; chapters: number[] };
  counts: ContentsImportCounts;
}

const byNumber = <T extends { number: number }>(a: T, b: T): number => a.number - b.number;
const sectionKey = (s: { part: number; number: number }): string => `${s.part}.${s.number}`;

/**
 * One string for one stored state, whatever order the rows were read in. Its hash is the preview's `base`: an import
 * is refused when what is stored is no longer what its preview was made against. The notes are part of it, so the
 * warnings an admin read are still the warnings when they confirm.
 */
export function baseString(stored: StoredContents, notes: StoredNote[]): string {
  return JSON.stringify({
    parts: [...stored.parts].sort(byNumber).map((p) => [p.number, p.title]),
    sections: [...stored.sections].sort((a, b) => a.part - b.part || a.number - b.number).map((s) => [s.part, s.number, s.title]),
    chapters: [...stored.chapters].sort(byNumber).map((c) => [c.number, c.title, c.part, c.partNumber, c.section, c.pageFrom, c.pageTo]),
    notes: notes.map((n) => [n.slug, n.kind, n.chapter, n.chapterTitle, n.pageFrom, n.pageTo]).sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)),
  });
}

/** Every chapter as the file would leave it, with the printed name of its part. */
export function targetChapters(file: BookContentsFile): StoredChapter[] {
  const name = new Map(file.parts.map((p) => [p.number, p.title]));
  return contentsChapters(file).map((c) => ({ number: c.number, title: c.title, part: name.get(c.part)!, partNumber: c.part, section: c.section, pageFrom: c.pageFrom, pageTo: c.pageTo }));
}

const sameChapter = (a: StoredChapter, b: StoredChapter): boolean =>
  a.title === b.title && a.part === b.part && a.partNumber === b.partNumber && a.section === b.section && a.pageFrom === b.pageFrom && a.pageTo === b.pageTo;

/** What importing the file over the stored contents would write. Nothing is ever removed. */
export function planImport(stored: StoredContents, file: BookContentsFile): ImportPlan {
  const hadPart = new Map(stored.parts.map((p) => [p.number, p.title]));
  const hadSection = new Map(stored.sections.map((s) => [sectionKey(s), s.title]));
  const hadChapter = new Map(stored.chapters.map((c) => [c.number, c]));

  const plan: ImportPlan = {
    parts: { add: [], rename: [] },
    sections: { add: [], rename: [] },
    chapters: { add: [], change: [] },
    kept: { parts: [], sections: [], chapters: [] },
    counts: { parts: { total: 0, added: 0, changed: 0 }, sections: { total: 0, added: 0, changed: 0 }, chapters: { total: 0, added: 0, changed: 0 }, kept: 0 },
  };

  const fileSections: Array<{ part: number; number: number; title: string }> = [];
  for (const p of file.parts) {
    const was = hadPart.get(p.number);
    if (was === undefined) plan.parts.add.push({ number: p.number, title: p.title });
    else if (was !== p.title) plan.parts.rename.push({ number: p.number, title: p.title, was });
    for (const s of p.sections ?? []) fileSections.push({ part: p.number, number: s.number, title: s.title });
  }
  for (const s of fileSections) {
    const was = hadSection.get(sectionKey(s));
    if (was === undefined) plan.sections.add.push(s);
    else if (was !== s.title) plan.sections.rename.push({ ...s, was });
  }
  const targets = targetChapters(file);
  for (const after of targets) {
    const before = hadChapter.get(after.number);
    if (!before) plan.chapters.add.push(after);
    else if (!sameChapter(before, after)) plan.chapters.change.push({ before, after });
  }

  const inFile = { parts: new Set(file.parts.map((p) => p.number)), sections: new Set(fileSections.map(sectionKey)), chapters: new Set(targets.map((c) => c.number)) };
  plan.kept.parts = stored.parts.filter((p) => !inFile.parts.has(p.number)).map((p) => p.number).sort((a, b) => a - b);
  plan.kept.sections = stored.sections.filter((s) => !inFile.sections.has(sectionKey(s))).map((s) => ({ part: s.part, number: s.number }));
  plan.kept.chapters = stored.chapters.filter((c) => !inFile.chapters.has(c.number)).map((c) => c.number).sort((a, b) => a - b);

  plan.counts = {
    parts: { total: file.parts.length, added: plan.parts.add.length, changed: plan.parts.rename.length },
    sections: { total: fileSections.length, added: plan.sections.add.length, changed: plan.sections.rename.length },
    chapters: { total: targets.length, added: plan.chapters.add.length, changed: plan.chapters.change.length },
    kept: plan.kept.chapters.length,
  };
  return plan;
}

/** True when the import would write nothing. */
export const nothingToImport = (p: ImportPlan): boolean =>
  p.parts.add.length + p.parts.rename.length + p.sections.add.length + p.sections.rename.length + p.chapters.add.length + p.chapters.change.length === 0;

/** "chapter 4", "chapters 4, 5 and 9", "chapters 4, 5, 6 and 12 more". */
function chapterList(numbers: number[], word = 'chapter'): string {
  const sorted = [...numbers].sort((a, b) => a - b);
  if (sorted.length === 1) return `${word} ${sorted[0]}`;
  const shown = sorted.slice(0, 8);
  const rest = sorted.length - shown.length;
  return `${word}s ${rest ? `${shown.join(', ')} and ${rest} more` : `${shown.slice(0, -1).join(', ')} and ${shown.at(-1)}`}`;
}

const pagesOf = (from: number, to: number | null): string => (to === null ? `${from} onwards` : to === from ? `${from}` : `${from}–${to}`);
const NOTE = { live: 'The live note', draft: 'The draft of' } as const;

/**
 * What an admin should know before saying yes. None of these stops the import: a note is never touched by it, and a
 * version keeps the chapter title and pages it was written under until it is replaced.
 */
export function importWarnings(file: BookContentsFile, plan: ImportPlan, notes: StoredNote[]): ContentsWarning[] {
  const out: ContentsWarning[] = [];
  const target = new Map(targetChapters(file).map((c) => [c.number, c]));

  // A doctor's "read this part first" choice is kept by the part's name. It is lost only when no part carries that
  // name any more; a chapter that moves between two parts that both remain loses no one's choice.
  const names = new Set(file.parts.map((p) => p.title));
  const gone = new Map<string, { to: Set<string>; chapters: number[] }>();
  for (const { before, after } of plan.chapters.change) {
    if (before.part === null || before.part === after.part || names.has(before.part)) continue;
    const g = gone.get(before.part) ?? { to: new Set<string>(), chapters: [] };
    g.to.add(after.part!);
    g.chapters.push(after.number);
    gone.set(before.part, g);
  }
  for (const [was, g] of gone)
    out.push({
      kind: 'partRenamed',
      chapter: null,
      topic: null,
      message: `No part is called "${was}" any more: ${chapterList(g.chapters)} ${g.chapters.length === 1 ? 'goes' : 'go'} to ${[...g.to].map((t) => `"${t}"`).join(' and ')}. A doctor who chose to read "${was}" first loses that choice.`,
    });

  for (const n of [...notes].sort((a, b) => a.chapter - b.chapter || a.slug.localeCompare(b.slug) || a.kind.localeCompare(b.kind))) {
    const c = target.get(n.chapter);
    if (!c) continue;
    const who = n.kind === 'live' ? `${NOTE.live} ${n.slug}` : `${NOTE.draft} ${n.slug}`;
    if (n.pageFrom < c.pageFrom || (c.pageTo !== null && (n.pageTo ?? n.pageFrom) > c.pageTo))
      out.push({
        kind: 'notePages',
        chapter: n.chapter,
        topic: n.slug,
        message: `${who} was written from pages ${pagesOf(n.pageFrom, n.pageTo ?? n.pageFrom)}, outside chapter ${n.chapter}'s pages (${pagesOf(c.pageFrom, c.pageTo)}). It keeps working; replace it from the repo and sign it off again so its trust line names the right pages.`,
      });
    if (n.chapterTitle !== c.title)
      out.push({
        kind: 'noteChapterTitle',
        chapter: n.chapter,
        topic: n.slug,
        message: `${who} was written under the chapter's old name "${n.chapterTitle}" (now "${c.title}"). Its trust line keeps the old name until it is replaced and signed off again.`,
      });
  }

  for (const number of plan.kept.parts) out.push({ kind: 'notInFile', chapter: null, topic: null, message: `Part ${number} is stored and is not in the file. It stays.` });
  for (const x of plan.kept.sections) out.push({ kind: 'notInFile', chapter: null, topic: null, message: `Section ${x.number} of part ${x.part} is stored and is not in the file. It stays.` });
  if (plan.kept.chapters.length)
    out.push({
      kind: 'notInFile',
      chapter: plan.kept.chapters.length === 1 ? plan.kept.chapters[0]! : null,
      topic: null,
      message: `${chapterList(plan.kept.chapters, 'Chapter')} ${plan.kept.chapters.length === 1 ? 'is' : 'are'} stored and not in the file. ${plan.kept.chapters.length === 1 ? 'It stays as it is' : 'They stay as they are'}, and can no longer be changed one at a time once this book is imported.`,
    });
  return out;
}

/**
 * The preview's chapter list: every chapter that has notes, whatever happens to it; then the changed; then the new.
 * Of those without notes, {@link CONTENTS_PREVIEW_ROWS} at most.
 */
export function previewChapters(stored: StoredContents, file: BookContentsFile, plan: ImportPlan, notes: StoredNote[]): { chapters: ContentsChapterChange[]; more: number } {
  const tally = new Map<number, { live: number; drafts: number }>();
  for (const n of notes) {
    const t = tally.get(n.chapter) ?? { live: 0, drafts: 0 };
    if (n.kind === 'live') t.live += 1;
    else t.drafts += 1;
    tally.set(n.chapter, t);
  }
  const had = new Map(stored.chapters.map((c) => [c.number, c]));
  const state = ({ number: _n, ...s }: StoredChapter): ContentsChapterState => s;
  const row = (after: StoredChapter): ContentsChapterChange => {
    const before = had.get(after.number);
    return { number: after.number, before: before ? state(before) : null, after: state(after), notes: tally.get(after.number) ?? { live: 0, drafts: 0 } };
  };

  const withNotes = targetChapters(file).filter((c) => tally.has(c.number)).map(row);
  const rest = [...plan.chapters.change.map((c) => c.after), ...plan.chapters.add].filter((c) => !tally.has(c.number)).map(row);
  return { chapters: [...withNotes, ...rest.slice(0, CONTENTS_PREVIEW_ROWS)], more: Math.max(0, rest.length - CONTENTS_PREVIEW_ROWS) };
}
