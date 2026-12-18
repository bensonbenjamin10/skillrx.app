import type { Block, Highlight, SectionNote } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { bodyLine, markRows, spokenRow } from '../marks/markRows';
import { sectionsOf } from '../model';
import { attemptFor, EARLIER, isNoteKey, nextStep, NOTE_FAILED_LINE, NOTE_LIMIT_LINE, noteKey, noteRow, placeNote, placeNotes, plainNote, restoreBody, sectionInView, withNotes } from './noteRows';

const t = (text: string) => [{ text }];
const BLOCKS = [
  { id: 'b-intro', type: 'text', content: t('Fever that outlasts three weeks needs a plan.') },
  { id: 'h-causes', type: 'heading', level: 1, text: '2 · The four causes' },
  { id: 'b-rash', type: 'text', content: t('The evanescent salmon-pink rash comes with the fever.') },
  { id: 'h-work', type: 'heading', level: 1, text: '3 · The work-up, step by step' },
  { id: 'b-hist', type: 'text', content: t('Take the history again.') },
  { id: 'h-blind', type: 'heading', level: 1, text: '4 · When to treat blind' },
  { id: 'b-blind', type: 'text', content: t('empirical endocarditis treatment after repeated cultures') },
] as unknown as Block[];
const SECTIONS = sectionsOf(BLOCKS);
const TITLE = 'Fever of unknown origin';

let seq = 0;
const note = (section: string, over: Partial<SectionNote> = {}): SectionNote => ({ id: `n${++seq}`, section, text: 'Ask about raw milk in every FUO history.', step: 1, version: 3, fits: true, updatedAt: '2026-12-14T10:00:00.000Z', ...over });
const hl = (block: string, over: Partial<Highlight> = {}): Highlight => ({ id: `h${++seq}`, anchor: { block }, origin: 'doctor', askId: null, label: null, version: 3, fits: true, at: '2026-12-13T10:00:00.000Z', ...over });

describe('noteRow', () => {
  it('reads "Your note · <section>" over her words, and opens the section', () => {
    const r = noteRow(note('h-work'), BLOCKS, SECTIONS, TITLE);
    expect(r.heading).toBe('Your note · The work-up, step by step');
    expect(r.body).toEqual({ kind: 'note', text: 'Ask about raw milk in every FUO history.', fits: true, section: 'h-work' });
    expect(bodyLine(r.body)).toBe('Ask about raw milk in every FUO history.');
    expect(r.opens).toEqual({ block: 'h-work' });
    expect(isNoteKey(r.key)).toBe(true);
    expect(r.key).toBe(noteKey(r.id));
    expect(spokenRow(r)).toBe('Your note · The work-up, step by step. Ask about raw milk in every FUO history.');
  });
  it('names the part before the first heading by the note’s title, and opens its first block', () => {
    const r = noteRow(note(''), BLOCKS, SECTIONS, TITLE);
    expect(r.heading).toBe(`Your note · ${TITLE}`);
    expect(r.opens).toEqual({ block: 'b-intro' });
  });
  it('says a note under a changed heading is from an earlier version, and still opens it', () => {
    const r = noteRow(note('h-blind', { fits: false }), BLOCKS, SECTIONS, TITLE);
    expect(r.heading).toBe(`Your note · When to treat blind · ${EARLIER}`);
    expect(r.body).toMatchObject({ fits: false });
    expect(r.opens).toEqual({ block: 'h-blind' });
  });
  it('keeps a note whose section is gone, opening nothing', () => {
    const r = noteRow(note('h-gone', { fits: false }), BLOCKS, SECTIONS, TITLE);
    expect(r.heading).toBe(`Your note · ${EARLIER}`);
    expect(r.opens).toBeNull();
  });
});

describe('withNotes', () => {
  it('puts each note after the marks of its section, in reading order', () => {
    const marks = markRows([hl('b-blind'), hl('b-rash'), hl('b-intro')], BLOCKS, SECTIONS);
    const rows = withNotes(marks, [note('h-work', { id: 'w' }), note('h-causes', { id: 'c' }), note('', { id: 'top' }), note('h-gone', { id: 'gone', fits: false })], BLOCKS, SECTIONS, TITLE);
    expect(rows.map((r) => (r.body.kind === 'note' ? r.id : r.opens?.block))).toEqual(['b-intro', 'top', 'b-rash', 'c', 'w', 'b-blind', 'gone']);
  });
  it('keeps the server’s order of notes in one section', () => {
    const rows = withNotes([], [note('h-work', { id: 'a' }), note('h-work', { id: 'b' })], BLOCKS, SECTIONS, TITLE);
    expect(rows.map((r) => r.id)).toEqual(['a', 'b']);
  });
  it('puts a gone note after a mark that opens nothing', () => {
    const marks = markRows([hl('b-removed')], BLOCKS, SECTIONS);
    const rows = withNotes(marks, [note('h-gone', { id: 'gone', fits: false })], BLOCKS, SECTIONS, TITLE);
    expect(rows.map((r) => r.id)).toEqual([marks[0]!.id, 'gone']);
  });
});

describe('placeNotes', () => {
  it('draws a note after the last block of its section', () => {
    const p = placeNotes([note('h-causes', { id: 'c' }), note('h-blind', { id: 'b' }), note('', { id: 'top' }), note('h-gone', { id: 'g' })], BLOCKS, SECTIONS);
    expect(p.after.get('b-rash')?.map((n) => n.id)).toEqual(['c']);
    expect(p.after.get('b-blind')?.map((n) => n.id)).toEqual(['b']);
    expect(p.after.get('b-intro')?.map((n) => n.id)).toEqual(['top']);
    expect([...p.after.values()].flat().some((n) => n.id === 'g')).toBe(false);
    expect(p.top).toEqual([]);
  });
  it('draws a note on the part before the first heading at the note’s head when the note opens with a heading', () => {
    const blocks = BLOCKS.slice(1);
    const p = placeNotes([note('', { id: 'top' })], blocks, sectionsOf(blocks));
    expect(p.top.map((n) => n.id)).toEqual(['top']);
  });
  it('draws every note after the last block when the note has no headings', () => {
    const blocks = [BLOCKS[0]!];
    expect(placeNotes([note('', { id: 'top' })], blocks, []).after.get('b-intro')?.map((n) => n.id)).toEqual(['top']);
  });
});

describe('the field', () => {
  it('names the section in view, or the note before the first heading', () => {
    expect(sectionInView(SECTIONS, 6, TITLE)).toEqual({ section: 'h-blind', title: 'When to treat blind' });
    expect(sectionInView(SECTIONS, 0, TITLE)).toEqual({ section: '', title: TITLE });
  });
  it('sends the next step, and says the limit shortly', () => {
    expect(nextStep({ step: 4 })).toBe(5);
    expect(NOTE_LIMIT_LINE).toBe('This note holds 200 of your notes. Delete one to add another.');
  });
});

describe('the field and Undo (review H1, M2, L8, U2, U4)', () => {
  it('Undo sends the version and section the note was written on, not the version on screen', () => {
    const d = note('h-work', { version: 2, step: 4, fits: false, text: 'Written under the old heading.' });
    expect(restoreBody('fuo', d)).toEqual({ topic: 'fuo', version: 2, section: 'h-work', text: 'Written under the old heading.', step: 5 });
  });

  it('puts a note back where it stood, replaces one the list has, and adds a new one last', () => {
    const [a, b, c] = [note('h-work'), note('h-work'), note('h-work')];
    expect(placeNote([a, c], b, 1).map((n) => n.id)).toEqual([a.id, b.id, c.id]);
    expect(placeNote([a, c], b, 9).map((n) => n.id)).toEqual([a.id, c.id, b.id]);
    expect(placeNote([a, c], b).map((n) => n.id)).toEqual([a.id, c.id, b.id]);
    const edited = { ...a, step: 2 };
    expect(placeNote([a, c], edited, 1)).toEqual([edited, c]);
  });

  it('keeps one id while her words and the section are unchanged, and a new one when either changes', () => {
    let n = 0;
    const make = () => `id${++n}`;
    const first = attemptFor(null, 'Raw milk', 'h-work', make);
    expect(attemptFor(first, 'Raw milk', 'h-work', make)).toBe(first);
    expect(attemptFor(first, 'Raw milk, goats', 'h-work', make).id).toBe('id2');
    expect(attemptFor(first, 'Raw milk', 'h-blind', make).id).toBe('id3');
  });

  it('sends her words as the server takes them: line breaks and tabs, no other control character', () => {
    expect(plainNote('one\r\ntwo\rthree\tfour\u0007\u0000\u001b[1m')).toBe('one\ntwo\nthree\tfour[1m');
    expect(plainNote('Ask about raw milk 🐐')).toBe('Ask about raw milk 🐐');
  });

  it('says a failed send with a full stop', () => {
    expect(NOTE_FAILED_LINE).toBe('Couldn’t save your note. Try again.');
  });
});
