import { findInLibrary, type FoundRow, LIBRARY_OWN_SUBJECT, type LibraryContents, type LibraryContentsResponse } from '@skillrx/contracts';
import { z } from 'zod';
import { callJson, seg } from '../mcp-api';
import { type AdminTool, type ReadResult, readTool } from '../mcp-tool-types';

/**
 * Try the Library's Find box as the connected admin (R1-95). Find is ONE pure rule in `@skillrx/contracts`
 * (`findInLibrary`) that the app runs over the contents it keeps; this tool reads the same contents from the same
 * route a doctor's app does and runs the same function, so what the card shows is what the app lists, in its order.
 */
const READ_AS: Record<ReturnType<typeof findInLibrary>['kind'], string> = {
  empty: 'nothing to look for (under two letters, or digits no book has)',
  part: 'a part number',
  page: 'a page number',
  number: 'a chapter number',
  words: 'words',
};
/** The card lists this many rows; `data` carries them all. */
const CARD_ROWS = 40;
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

/** What Find answers for `q`, as a card. Pure: the contents are whatever the route answered. */
export function foundCard(contents: LibraryContents, q: string, part?: number): ReadResult {
  const found = findInLibrary(contents, q, part === undefined ? {} : { part });
  const chapter = new Map(contents.chapters.map((c) => [c.number, c] as const));
  const note = new Map(contents.notes.map((n) => [n.slug, n] as const));
  const partTitle = new Map(contents.parts.map((p) => [p.number, p.title] as const));
  const partName = (n: number) => (n === 0 ? 'No part' : `Part ${n}`);
  const why = (r: Extract<FoundRow, { kind: 'note' }>) => (r.also ? `Also called ${r.also}` : r.inChapter ? `In Ch ${r.chapter} · ${chapter.get(r.chapter)?.title ?? ''}` : '—');
  const rows = found.rows.map((r) =>
    r.kind === 'note'
      ? ['Note', `Ch ${r.chapter}`, note.get(r.slug)?.title ?? r.slug, partName(r.part), why(r)]
      : ['Chapter, no note yet', `Ch ${r.chapter}`, chapter.get(r.chapter)?.title ?? '', partName(r.part), chapter.get(r.chapter)?.nearest ? `Nearest note: ${note.get(chapter.get(r.chapter)!.nearest!)?.title ?? chapter.get(r.chapter)!.nearest}` : '—'],
  );
  const notes = found.rows.filter((r) => r.kind === 'note').length;
  const sections = found.sections.map((s) => `Part ${s.part} § ${s.number} ${contents.parts.find((p) => p.number === s.part)?.sections.find((x) => x.number === s.number)?.title ?? ''}`.trim());
  const nothing = !found.rows.length && !found.parts.length && !found.sections.length;
  const within = part === undefined ? '' : ` inside ${partName(part).toLowerCase()}`;
  return {
    summary: nothing
      ? `Find gives nothing for “${q}”${within} (read as ${READ_AS[found.kind]}).`
      : `Find gives ${plural(notes, 'note')} and ${plural(found.rows.length - notes, 'chapter')} with no note for “${q}”${within}${found.parts.length || sections.length ? `, and lists ${plural(found.parts.length, 'part')} and ${plural(sections.length, 'section')}` : ''}.`,
    view: {
      kind: 'card',
      title: nothing ? `Nothing found for “${q}”` : `Find: “${q}”`,
      tone: 'neutral',
      facts: [
        { label: 'Book', value: `${contents.book.title}, ${contents.book.edition}` },
        { label: 'Read as', value: found.kind === 'page' && found.page !== null ? `page ${found.page}` : READ_AS[found.kind] },
        ...(part === undefined ? [] : [{ label: 'Inside', value: `${partName(part)}${partTitle.get(part) ? ` · ${partTitle.get(part)}` : ''}` }]),
        { label: 'Parts', value: found.parts.map((n) => `Part ${n} ${partTitle.get(n) ?? ''}`.trim()).join('; ') || '—' },
        { label: 'Sections', value: sections.join('; ') || '—' },
        { label: 'In the book', value: `${plural(contents.chapters.length, 'chapter')}, ${plural(contents.notes.length, 'live note')}` },
      ],
      table: { columns: ['Kind', 'Chapter', 'Name', 'Part', 'Why'], rows: rows.slice(0, CARD_ROWS) },
      notes: [
        ...(rows.length > CARD_ROWS ? [`${rows.length - CARD_ROWS} more rows are not shown here; the app lists three in each part and “Show all”.`] : []),
        'The rows are in the app’s order: the part with the most rows first; inside a part, notes found by their own name, then everything found by the printed chapter name in book order.',
      ],
    },
    data: { found, contentsHash: contents.hash },
  };
}

const tryLibraryFind = readTool({
  name: 'try_library_find',
  title: 'Try the Library’s Find box',
  description:
    'Shows what the Library’s Find box lists for what a doctor types: a note’s name or another name for it (“AKI”), a printed chapter name, “ch 128”, “p 2300” or “part 5”. It runs the app’s own rule over the book’s contents as the app reads them, so the rows and their order are the app’s. Leave subject out for the book of your own subject, or give a specialty id (list_onboarding_options) to read another subject’s book, or a book’s slug (list_books) when a subject has several; give part to look inside one part only. Use it to check that a note is found by the names doctors use before or after it is signed off (a name takes effect when its note is published).',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ q: z.string().trim().min(1).max(80), subject: z.string().trim().min(1).max(60).optional(), part: z.number().int().min(0).max(999).optional() }),
  async run({ api }, input) {
    const r = await callJson<LibraryContentsResponse>(api, { method: 'GET', path: `/v1/library/subjects/${seg(input.subject ?? LIBRARY_OWN_SUBJECT)}/contents` });
    if (!r.contents)
      return {
        summary: 'You have no plan in the app yet, so you have no Library to look in.',
        view: { kind: 'card', title: 'No Library yet', tone: 'warn', notes: ['The Library opens once you have a plan: finish onboarding in the app as this admin (segment, goal and daily time), or set a goal the app can plan. You need one of your own even to read another subject’s book.'] },
        data: r,
      };
    return foundCard(r.contents, input.q, input.part);
  },
});

export const LIBRARY_TOOLS: AdminTool[] = [tryLibraryFind];
