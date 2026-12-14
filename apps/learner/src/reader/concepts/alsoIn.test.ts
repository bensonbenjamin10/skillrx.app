import { describe, expect, it } from 'vitest';
import { alsoGroups, backHead, backRowHead, backRowLine } from './alsoIn';

const note = (topic: string, title: string) => ({ topic, title, section: '2 · Causes', block: `${topic}-b`, part: null });
const sectionOf = (b: string) => ({ a1: 0, a2: 0, b1: 1, c1: 2 })[b] ?? -1;

describe('Also in', () => {
  it('names the other sections of this note, never the one she opened it from, without their numbers', () => {
    const g = alsoGroups({ inThisNote: [{ section: '1 · Start', block: 'a2', part: null }, { section: '2 · The four causes', block: 'b1', part: null }], otherNotes: [], otherNotesTotal: 0 }, 'a1', sectionOf);
    expect(g).toEqual([{ label: 'Also in this note', chips: [{ key: 'here:b1', label: 'The four causes', place: { topic: null, block: 'b1' } }], more: 0 }]);
  });
  it('leaves a group out when it has nothing, and says one other note in the singular', () => {
    expect(alsoGroups({ inThisNote: [], otherNotes: [], otherNotesTotal: 0 }, 'a1', sectionOf)).toEqual([]);
    const g = alsoGroups({ inThisNote: [], otherNotes: [note('fuo', 'Fever of unknown origin')], otherNotesTotal: 1 }, null, sectionOf)[0]!;
    expect(g.label).toBe('Also in 1 other note');
    expect(g.chips[0]).toEqual({ key: 'note:fuo', label: 'Fever of unknown origin', place: { topic: 'fuo', block: 'fuo-b' } });
  });
  it('shows three notes whole; past three, two and "+N" for the rest, all of them once asked', () => {
    const four = ['aki', 'dka', 'cap', 'fuo'].map((s) => note(s, s.toUpperCase()));
    const three = alsoGroups({ inThisNote: [], otherNotes: four.slice(0, 3), otherNotesTotal: 3 }, null, sectionOf)[0]!;
    expect([three.chips.length, three.more]).toEqual([3, 0]);
    const cut = alsoGroups({ inThisNote: [], otherNotes: four, otherNotesTotal: 25 }, null, sectionOf)[0]!;
    expect([cut.label, cut.chips.map((c) => c.label), cut.more]).toEqual(['Also in 25 other notes', ['AKI', 'DKA'], 2]);
    const all = alsoGroups({ inThisNote: [], otherNotes: four, otherNotesTotal: 4 }, null, sectionOf, true)[0]!;
    expect([all.chips.length, all.more]).toEqual([4, 0]);
  });
});

describe('the end of the note', () => {
  const place = (title: string, section: string | null) => ({ topic: title.toLowerCase(), title, section, block: 'x', part: null, line: ' …abscess; culture-negative endocarditis… ' });
  it('names the notes once each, and counts the places', () => {
    expect(backHead({ places: [place('Fever of unknown origin', 'a'), place('Fever of unknown origin', 'b'), place('Community-acquired pneumonia', 'c')], total: 3 })).toEqual({
      title: 'This note comes up in 3 other places',
      sub: 'In Fever of unknown origin and Community-acquired pneumonia. Each opens at its section, with a way back here.',
    });
    expect(backHead({ places: [place('Sepsis', null)], total: 1 })).toEqual({ title: 'This note comes up in 1 other place', sub: 'In Sepsis. It opens at its section, with a way back here.' });
  });
  it('names three notes at most, and says how many more', () => {
    const many = ['A', 'B', 'C', 'D', 'E'].map((n) => place(n, 's'));
    expect(backHead({ places: many, total: 5 })?.sub).toBe('In A, B, C and 2 more notes. Each opens at its section, with a way back here.');
  });
  it('is nothing when no note links here', () => expect(backHead({ places: [], total: 0 })).toBeNull());
  it('writes a row as "Note › Section" over its words in quotes', () => {
    expect(backRowHead(place('Sepsis', '3 · How sick'))).toBe('Sepsis › How sick');
    expect(backRowHead(place('Sepsis', null))).toBe('Sepsis');
    expect(backRowLine(' …abscess… ')).toBe('“…abscess…”');
  });
});
