import { LibraryContents } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { foundCard } from './library.tools';

/** A small book as the contents route answers it: two parts, one with a section, five chapters, three notes. */
const contents = LibraryContents.parse({
  hash: 'c'.repeat(64),
  book: { slug: 'harrisons-21e', title: "Harrison's Principles of Internal Medicine", edition: '21e', shortLabel: 'H21' },
  parts: [
    { number: 5, title: 'Infectious Diseases', sections: [{ number: 2, title: 'Clinical Syndromes: Community-Acquired Infections', from: 126, to: 130 }] },
    { number: 9, title: 'Disorders of the Kidney and Urinary Tract', sections: [] },
  ],
  chapters: [
    { number: 126, title: 'Pneumonia', part: 5, section: 2, pages: { from: 1009, to: 1019 }, nearest: null },
    { number: 128, title: 'Infective Endocarditis', part: 5, section: 2, pages: { from: 1022, to: 1033 }, nearest: 'cap' },
    { number: 130, title: 'Infectious Arthritis', part: 5, section: 2, pages: { from: 1040, to: 1046 }, nearest: null },
    { number: 310, title: 'Acute Kidney Injury', part: 9, section: null, pages: { from: 2296, to: 2308 }, nearest: null },
    { number: 313, title: 'Transplantation in the Treatment of Renal Failure', part: 9, section: null, pages: { from: 2325, to: null }, nearest: 'aki' },
  ],
  notes: [
    { slug: 'cap', title: 'Community-acquired pneumonia', chapter: 126, aliases: ['CAP'], highYield: true, checks: 6 },
    { slug: 'septic-joint', title: 'The hot swollen joint', chapter: 130, aliases: [], highYield: true, checks: 4 },
    { slug: 'aki', title: 'Acute kidney injury', chapter: 310, aliases: ['AKI', 'acute renal failure'], highYield: true, checks: 6 },
  ],
});
const table = (q: string, part?: number) => foundCard(contents, q, part).view.table!.rows;

describe('the admin’s try of the Library’s Find box', () => {
  it('lists what the app lists, in its order, and says why each row was found', () => {
    const card = foundCard(contents, 'renal failure');
    expect(card.view.title).toBe('Find: “renal failure”');
    expect(card.view.table).toEqual({
      columns: ['Kind', 'Chapter', 'Name', 'Part', 'Why'],
      rows: [
        ['Note', 'Ch 310', 'Acute kidney injury', 'Part 9', 'Also called acute renal failure'],
        ['Chapter, no note yet', 'Ch 313', 'Transplantation in the Treatment of Renal Failure', 'Part 9', 'Nearest note: Acute kidney injury'],
      ],
    });
    expect(card.summary).toBe('Find gives 1 note and 1 chapter with no note for “renal failure”.');
    expect(card.data).toMatchObject({ contentsHash: 'c'.repeat(64), found: { kind: 'words', rows: [{ kind: 'note', slug: 'aki' }, { kind: 'chapter', chapter: 313 }] } });
  });

  it('names the printed chapter a note was found through, and the parts and sections matched by name', () => {
    // The note's own title does not say "arthritis": its chapter's printed name does.
    expect(table('arthritis')).toEqual([['Note', 'Ch 130', 'The hot swollen joint', 'Part 5', 'In Ch 130 · Infectious Arthritis']]);
    const card = foundCard(contents, 'infect');
    const facts = Object.fromEntries(card.view.facts!.map((f) => [f.label, f.value]));
    expect(facts).toMatchObject({
      Book: "Harrison's Principles of Internal Medicine, 21e",
      'Read as': 'words',
      Parts: 'Part 5 Infectious Diseases',
      Sections: 'Part 5 § 2 Clinical Syndromes: Community-Acquired Infections',
      'In the book': '5 chapters, 3 live notes',
    });
    expect(card.summary).toBe('Find gives 1 note and 1 chapter with no note for “infect”, and lists 1 part and 1 section.');
    // Both were found by a printed chapter name: one group, in book order, with or without a note.
    expect(table('infect')).toEqual([
      ['Chapter, no note yet', 'Ch 128', 'Infective Endocarditis', 'Part 5', 'Nearest note: Community-acquired pneumonia'],
      ['Note', 'Ch 130', 'The hot swollen joint', 'Part 5', 'In Ch 130 · Infectious Arthritis'],
    ]);
  });

  it('reads a chapter number, a page and a part as the app does', () => {
    expect(table('ch 126')).toEqual([['Note', 'Ch 126', 'Community-acquired pneumonia', 'Part 5', '—']]);
    const page = foundCard(contents, 'p 2300');
    expect(page.view.facts!.find((f) => f.label === 'Read as')!.value).toBe('page 2300');
    expect(page.view.table!.rows).toEqual([['Note', 'Ch 310', 'Acute kidney injury', 'Part 9', '—']]);
    const part = foundCard(contents, 'part 9');
    expect(Object.fromEntries(part.view.facts!.map((f) => [f.label, f.value]))).toMatchObject({ 'Read as': 'a part number', Parts: 'Part 9 Disorders of the Kidney and Urinary Tract' });
  });

  it('looks inside one part when asked, and says plainly when there is nothing', () => {
    expect(table('acute')).toEqual([['Note', 'Ch 310', 'Acute kidney injury', 'Part 9', '—']]);
    const inside = foundCard(contents, 'acute', 5);
    expect([inside.view.title, inside.view.table!.rows, inside.summary]).toEqual(['Nothing found for “acute”', [], 'Find gives nothing for “acute” inside part 5 (read as words).']);
    expect(inside.view.facts!.find((f) => f.label === 'Inside')!.value).toBe('Part 5 · Infectious Diseases');
    expect(foundCard(contents, 'x').summary).toBe('Find gives nothing for “x” (read as nothing to look for (under two letters, or digits no book has)).');
  });
});
