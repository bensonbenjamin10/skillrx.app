import type { ContentsChapterState, ContentsPreview } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { chapterLine, contentsCard } from './contents.tools';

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
};

describe('the confirm card of a contents import', () => {
  it('writes a chapter in one line: its name, pages and place', () => {
    expect(chapterLine(state())).toBe('Fever of Unknown Origin · pp. 145–151 · Part 2, Section 2');
    expect(chapterLine(state({ section: null, pageTo: null }))).toBe('Fever of Unknown Origin · p. 145 onwards · Part 2');
    expect(chapterLine(state({ partNumber: null, section: null, part: 'Infectious diseases' }))).toBe('Fever of Unknown Origin · pp. 145–151 · Infectious diseases');
    expect(chapterLine(state({ partNumber: null, section: null, part: null }))).toBe('Fever of Unknown Origin · pp. 145–151 · No part');
  });

  it('shows the whole hash, the counts, each renamed part and every chapter that has notes, before and after', () => {
    const card = contentsCard(preview, { source: { file: 'HPIM 21e_TOC.pdf' }, verification: { by: 'Dr Admin' } });
    expect(card.headline).toBe('Import the contents of harrisons-21e');
    expect(card.facts).toEqual([
      { label: 'File hash', value: 'a'.repeat(64) },
      { label: 'Read from', value: 'HPIM 21e_TOC.pdf' },
      { label: 'Checked against the print by', value: 'Dr Admin' },
      { label: 'Parts', value: '20 (19 new, 1 changed)' },
      { label: 'Sections', value: '58 (58 new, 0 changed)' },
      { label: 'Chapters', value: '492 (487 new, 5 changed)' },
      { label: 'Part 5', value: 'Infectious Diseases', before: 'Infectious diseases' },
      { label: 'Ch 20 (1 live, 1 draft)', value: 'Fever of Unknown Origin · pp. 145–151 · Part 2, Section 2', before: 'Fever of unknown origin · pp. 137–143 · No part' },
    ]);
    expect(card.warnings).toEqual(['The live note fuo was written from pages 137–143.']);
    expect(card.impact).toContain('Learners will see this');
  });

  it('says so when no one has checked the file against the print', () => {
    const card = contentsCard(preview, { source: {}, verification: null });
    expect(card.facts.map((f) => f.label)).not.toContain('Read from');
    expect(card.facts.find((f) => f.label === 'Checked against the print by')!.value).toBe('No one yet');
  });
});
