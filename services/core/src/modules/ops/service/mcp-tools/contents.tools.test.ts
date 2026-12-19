import type { ContentsChapterState, ContentsPreview } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { chapterLine, contentsCard, notesCell } from './contents.tools';

const state = (over: Partial<ContentsChapterState> = {}): ContentsChapterState => ({ title: 'Fever of Unknown Origin', part: 'Cardinal Manifestations', partNumber: 2, section: 2, pageFrom: 145, pageTo: 151, ...over });
const preview: ContentsPreview = {
  book: 'harrisons-21e',
  hash: 'a'.repeat(64),
  base: 'b'.repeat(64),
  unchanged: false,
  counts: { parts: { total: 20, added: 19, changed: 1 }, sections: { total: 58, added: 58, changed: 0 }, chapters: { total: 492, added: 487, changed: 5 }, kept: 0 },
  parts: [
    { number: 1, title: 'The Profession of Medicine', was: null },
    { number: 5, title: 'Infectious Diseases', was: 'Infectious diseases' },
  ],
  chapters: [
    { number: 20, before: state({ title: 'Fever of unknown origin', part: null, partNumber: null, section: null, pageFrom: 137, pageTo: 143 }), after: state(), notes: { live: 1, drafts: 1 } },
    { number: 21, before: null, after: state({ title: 'Twenty-one' }), notes: { live: 0, drafts: 0 } },
  ],
  more: 425,
  warnings: [{ kind: 'notePages', chapter: 20, topic: 'fuo', message: 'The live note fuo was written from pages 137–143.' }],
  warningsLeftOut: 0,
};

describe('the confirm card of a contents import', () => {
  it('writes a chapter in one line: its name, pages and place', () => {
    expect(chapterLine(state())).toBe('Fever of Unknown Origin · pp. 145–151 · Part 2, Section 2');
    expect(chapterLine(state({ section: null, pageTo: null }))).toBe('Fever of Unknown Origin · p. 145 onwards · Part 2');
    expect(chapterLine(state({ partNumber: null, section: null, part: 'Infectious diseases' }))).toBe('Fever of Unknown Origin · pp. 145–151 · Infectious diseases');
    expect(chapterLine(state({ partNumber: null, section: null, part: null }))).toBe('Fever of Unknown Origin · pp. 145–151 · No part');
  });

  it('shows the counts, each renamed part and every chapter that has notes, before and after, and nothing the model sent', () => {
    const card = contentsCard(preview);
    expect(card.headline).toBe('Import the contents of harrisons-21e');
    expect(card.facts).toEqual([
      { label: 'File', value: 'The reviewed contents file this build records for harrisons-21e (aaaaaaaaaaaa)' },
      { label: 'Parts', value: '20 (19 new, 1 changed)' },
      { label: 'Sections', value: '58 (58 new, 0 changed)' },
      { label: 'Chapters', value: '492 (487 new, 5 changed)' },
      { label: 'Part 5', value: 'Infectious Diseases', before: 'Infectious diseases' },
      { label: 'Ch 20 (1 live, 1 draft)', value: 'Fever of Unknown Origin · pp. 145–151 · Part 2, Section 2', before: 'Fever of unknown origin · pp. 137–143 · No part' },
    ]);
    expect(card.warnings).toEqual(['The live note fuo was written from pages 137–143.']);
    expect(card.impact).toContain('Learners will see this');
    expect(contentsCard({ ...preview, warningsLeftOut: 12 }).warnings.at(-1)).toBe('And 12 more of the same kinds.');
  });
});

describe('a chapter’s Notes cell in get_book_contents', () => {
  it('counts its own notes; else names the note that covers it, live before draft; else a dash', () => {
    expect(notesCell({ notes: { live: 1, drafts: 0 }, coveredBy: [{ slug: 'other', kind: 'live' }] })).toBe('1 live · 0 draft');
    expect(notesCell({ notes: { live: 0, drafts: 0 }, coveredBy: [{ slug: 'prev-draft', kind: 'draft' }, { slug: 'prev', kind: 'live' }] })).toBe('Covered in prev');
    expect(notesCell({ notes: { live: 0, drafts: 0 }, coveredBy: [{ slug: 'prev', kind: 'draft' }] })).toBe('Covered in prev (draft)');
    expect(notesCell({ notes: { live: 0, drafts: 0 }, coveredBy: [] })).toBe('—');
  });
});
