import type { ContentsChapterState, ContentsPreview, StoredBookContents } from '@skillrx/contracts';
import { z } from 'zod';
import { ApiCallError, callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, readTool, ToolRefusal, writeTool } from '../mcp-tool-types';
import { shortHash, Slug, when } from './shared';

const A = '/v1/admin/content';

const pages = (c: Pick<ContentsChapterState, 'pageFrom' | 'pageTo'>): string => (c.pageTo === null ? `p. ${c.pageFrom} onwards` : `pp. ${c.pageFrom}–${c.pageTo}`);
const place = (c: ContentsChapterState): string => (c.partNumber === null ? (c.part ?? 'No part') : `Part ${c.partNumber}${c.section === null ? '' : `, Section ${c.section}`}`);
/** A chapter in one line, as the card's before and after show it. */
export const chapterLine = (c: ContentsChapterState): string => `${c.title} · ${pages(c)} · ${place(c)}`;
const tally = (t: { total: number; added: number; changed: number }): string => `${t.total} (${t.added} new, ${t.changed} changed)`;
const plural = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : 's'}`;

/** A chapter's Notes cell: its own notes, else the note that covers it (`topic.alsoCovers`), else a dash. */
export const notesCell = (x: Pick<StoredBookContents['chapters'][number], 'notes' | 'coveredBy'>): string => {
  if (x.notes.live + x.notes.drafts) return `${x.notes.live} live · ${x.notes.drafts} draft`;
  const live = x.coveredBy.find((c) => c.kind === 'live');
  const by = live ?? x.coveredBy[0];
  return by ? `Covered in ${by.slug}${live ? '' : ' (draft)'}` : '—';
};

/**
 * The confirm card of a contents import, from the route's preview alone: nothing on it is taken from what the model
 * sent (a file's notes about its source and who checked it are not part of its hash, so they are not shown).
 */
export function contentsCard(p: ContentsPreview): Pick<PreparedChange, 'headline' | 'facts' | 'impact' | 'warnings' | 'undo'> {
  const withNotes = p.chapters.filter((c) => c.notes.live + c.notes.drafts > 0);
  return {
    headline: `Import the contents of ${p.book}`,
    facts: [
      { label: 'File', value: `The reviewed contents file this build records for ${p.book} (${shortHash(p.hash)})` },
      { label: 'Parts', value: tally(p.counts.parts) },
      { label: 'Sections', value: tally(p.counts.sections) },
      { label: 'Chapters', value: tally(p.counts.chapters) },
      ...p.parts.filter((x) => x.was !== null).map((x) => ({ label: `Part ${x.number}`, value: x.title, before: x.was! })),
      ...withNotes.map((c) => ({
        label: `Ch ${c.number} (${[c.notes.live ? `${c.notes.live} live` : '', c.notes.drafts ? plural(c.notes.drafts, 'draft') : ''].filter(Boolean).join(', ')})`,
        value: chapterLine(c.after),
        ...(c.before ? { before: chapterLine(c.before) } : {}),
      })),
    ],
    impact:
      'Learners will see this: the book’s chapters take their printed names, parts and pages in the Library, the Path and Your weeks, at once (no pages, for a book whose pages are not verified). No note is touched: each keeps the chapter name and pages it was signed off with until it is replaced.',
    warnings: [...p.warnings.map((w) => w.message), ...(p.warningsLeftOut ? [`And ${p.warningsLeftOut} more of the same kinds.`] : [])],
    undo: 'Nothing is deleted. To put names or pages back, the file is corrected in the repository and imported again.',
  };
}

const importContents = writeTool({
  name: 'import_book_contents',
  title: 'Import a book’s contents',
  description:
    'Imports a book’s whole numbered contents (every part, section and chapter, with printed names and pages) from its reviewed contents file in the repository (content/<subject>/<book>.contents.json). Pass the file’s whole JSON as "file", exactly as it is on the main branch: SkillRx imports only the reviewed file its build records and refuses any other, so never retype, shorten or correct it (if it is refused, read the file again). The book must exist. No note is changed and nothing is deleted. Learners see the new names, so the admin confirms on the card.',
  capability: 'content.write',
  tier: 'live',
  input: z.object({ file: z.record(z.string(), z.unknown()).describe('The whole contents file (the JSON in content/<subject>/<book>.contents.json).') }),
  async prepare({ api }, { file }): Promise<PreparedChange> {
    const slug = Slug.safeParse(file.slug);
    if (!slug.success) throw new ToolRefusal('MCP_CONTENTS_INVALID', 'The file has no book slug. Pass the whole contents file.');
    let p: ContentsPreview;
    try {
      p = await callJson<ContentsPreview>(api, { method: 'POST', path: `${A}/books/${seg(slug.data)}/contents/preview`, body: file });
    } catch (e) {
      if (e instanceof ApiCallError && e.status === 404) throw new ToolRefusal('MCP_NO_BOOK', `There is no book "${slug.data}". Add it with upsert_book first.`);
      if (e instanceof ApiCallError && e.status === 400) {
        const more = e.issues.length > 1 ? ` (${e.issues.slice(1, 8).map((i) => `${i.path}: ${i.message}`).join('; ')})` : '';
        throw new ToolRefusal('MCP_CONTENTS_INVALID', `The contents file cannot be imported. ${e.message}${more}`);
      }
      throw e;
    }
    if (p.unchanged) throw new ToolRefusal('MCP_NOTHING_TO_CHANGE', `The stored contents of ${slug.data} already are this file (${shortHash(p.hash)}). Nothing would change.`);
    return {
      ...contentsCard(p),
      steps: [{ method: 'PUT', path: `${A}/books/${seg(slug.data)}/contents`, body: { file, hash: p.hash, base: p.base }, label: `Import the contents of ${slug.data}` }],
      after: { tool: 'get_book_contents', args: { book: slug.data } },
    };
  },
});

const getContents = readTool({
  name: 'get_book_contents',
  title: 'Show a book’s contents',
  description:
    'Shows a book’s contents as stored: its numbered parts with their sections and how many chapters each holds, and when its contents file was last imported. Pass "part" to list that part’s chapters (number, printed name, pages, section, notes; a chapter another note covers names that note).',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ book: Slug, part: z.number().int().min(1).max(999).optional() }),
  async run({ api }, { book, part }) {
    const c = await callJson<StoredBookContents>(api, { method: 'GET', path: `${A}/books/${seg(book)}/contents` });
    const imported = c.imported ? `Contents imported ${when(c.imported.at)} (${shortHash(c.imported.hash)})` : 'Contents never imported';
    const unplaced = c.chapters.filter((x) => x.partNumber === null).length;
    if (part !== undefined) {
      const p = c.parts.find((x) => x.number === part);
      if (!p) throw new ToolRefusal('MCP_NO_PART', c.parts.length ? `${book} has no part ${part} (it has parts 1 to ${c.parts.length}).` : `${book} has no parts yet: its contents were never imported.`);
      const rows = c.chapters.filter((x) => x.partNumber === part);
      return {
        summary: `Part ${p.number} of ${book}, ${p.title}: ${plural(rows.length, 'chapter')}.`,
        view: {
          kind: 'card',
          title: `Part ${p.number}: ${p.title}`,
          subtitle: `${book} · ${imported}`,
          table: {
            columns: ['Ch.', 'Chapter', 'Pages', 'Section', 'Notes'],
            rows: rows.map((x) => [String(x.number), x.title, pages(x), x.section === null ? '—' : String(x.section), notesCell(x)]),
          },
          notes: p.sections.map((s) => `Section ${s.number}: ${s.title} (${plural(s.chapters, 'chapter')})`),
        },
        data: { book, imported: c.imported, part: p, chapters: rows },
      };
    }
    return {
      summary: `${book}: ${plural(c.parts.length, 'part')}, ${plural(c.chapters.length, 'chapter')}. ${imported}.`,
      view: {
        kind: 'card',
        title: `Contents of ${book}`,
        subtitle: imported,
        table: { columns: ['Part', 'Name', 'Sections', 'Chapters'], rows: c.parts.map((p) => [String(p.number), p.title, p.sections.length ? String(p.sections.length) : '—', String(p.chapters)]) },
        notes: [...(unplaced ? [`${plural(unplaced, 'chapter')} in no numbered part.`] : []), 'Pass a part number to list its chapters.'],
      },
      data: { book, imported: c.imported, parts: c.parts, chapters: c.chapters.length, chaptersInNoPart: unplaced },
    };
  },
});

export const CONTENTS_TOOLS: AdminTool[] = [getContents, importContents];
