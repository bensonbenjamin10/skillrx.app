import { describe, expect, it } from 'vitest';
import { ChangeItemBody, NewLabelBody, SaveItemBody, sectionAt, sectionTitle } from './saved';

const h = (id: string, level: 1 | 2, text: string) => ({ id, type: 'heading', level, text });
const t = (id: string) => ({ id, type: 'text' });
const note = [t('open'), h('h1', 1, '1 · What counts as FUO'), t('a'), h('h1a', 2, 'In the elderly'), t('b'), h('h2', 1, '2 ·  Work-up'), t('c')];

describe('sectionAt', () => {
  it('a block belongs to the level-1 heading above it; a level-2 heading does not start a section', () => {
    expect(sectionAt(note, 'a')).toEqual({ id: 'h1', title: 'What counts as FUO' });
    expect(sectionAt(note, 'h1a')).toEqual({ id: 'h1', title: 'What counts as FUO' });
    expect(sectionAt(note, 'b')).toEqual({ id: 'h1', title: 'What counts as FUO' });
    expect(sectionAt(note, 'c')).toEqual({ id: 'h2', title: 'Work-up' });
  });

  it('the heading itself is in its own section', () => {
    expect(sectionAt(note, 'h2')).toEqual({ id: 'h2', title: 'Work-up' });
  });

  it("blocks above the first section are the note's opening, with the title the caller gives", () => {
    expect(sectionAt(note, 'open', 'Fever of unknown origin')).toEqual({ id: '', title: 'Fever of unknown origin' });
    expect(sectionAt([t('only')], 'only')).toEqual({ id: '', title: '' });
  });

  it('a block that is not in the note has no section', () => {
    expect(sectionAt(note, 'nope')).toBeNull();
    expect(sectionAt([], 'a')).toBeNull();
  });
});

describe('sectionTitle', () => {
  it('drops the number a section heading starts with, and nothing else', () => {
    expect(sectionTitle('12 · Duke criteria')).toBe('Duke criteria');
    expect(sectionTitle('Duke criteria')).toBe('Duke criteria');
    expect(sectionTitle('3 causes · and more')).toBe('3 causes · and more');
  });
});

describe('the bodies', () => {
  const topic = 'fever-of-unknown-origin';

  it('a section is saved by a block and a question by its id, never both', () => {
    expect(SaveItemBody.parse({ kind: 'section', topic, block: 'b-1' })).toEqual({ kind: 'section', topic, block: 'b-1', labelId: null, line: null });
    expect(SaveItemBody.safeParse({ kind: 'question', topic, questionId: 'q-1' }).success).toBe(true);
    expect(SaveItemBody.safeParse({ kind: 'section', topic, questionId: 'q-1' }).success).toBe(false);
    expect(SaveItemBody.safeParse({ kind: 'question', topic, block: 'b-1' }).success).toBe(false);
    expect(SaveItemBody.safeParse({ kind: 'section', topic, block: 'b-1', questionId: 'q-1' }).success).toBe(false);
    expect(SaveItemBody.safeParse({ kind: 'section', topic }).success).toBe(false);
  });

  it("the doctor's line is trimmed, a blank one is none, and it stops at 80", () => {
    expect(SaveItemBody.parse({ kind: 'section', topic, block: 'b-1', line: '  for rounds ' }).line).toBe('for rounds');
    expect(SaveItemBody.parse({ kind: 'section', topic, block: 'b-1', line: '   ' }).line).toBeNull();
    expect(SaveItemBody.safeParse({ kind: 'section', topic, block: 'b-1', line: 'x'.repeat(81) }).success).toBe(false);
    expect(ChangeItemBody.parse({ line: '' })).toEqual({ line: null });
  });

  it('a line and a label name are one line of plain text: no line break, tab or NUL inside', () => {
    const id = '7b0e3c9e-5d0a-4a52-9a43-0d1f6f1f0001';
    for (const bad of ['two\nlines', 'a\tb', 'a\u0000b', 'one\u2028two', 'one\u2029two']) {
      expect(SaveItemBody.safeParse({ kind: 'section', topic, block: 'b-1', line: bad }).success).toBe(false);
      expect(ChangeItemBody.safeParse({ line: bad }).success).toBe(false);
      expect(NewLabelBody.safeParse({ id, name: bad, colour: 'teal' }).success).toBe(false);
    }
    expect(SaveItemBody.parse({ kind: 'section', topic, block: 'b-1', line: 'परीक्षा के लिए 👩‍⚕️' }).line).toBe('परीक्षा के लिए 👩‍⚕️');
  });

  it('an id is taken in either case and kept in lower case, as it comes back', () => {
    const id = '7B0E3C9E-5D0A-4A52-9A43-0D1F6F1F0001';
    expect(NewLabelBody.parse({ id, name: 'Exam', colour: 'teal' }).id).toBe(id.toLowerCase());
    expect(SaveItemBody.parse({ kind: 'section', topic, block: 'b-1', labelId: id }).labelId).toBe(id.toLowerCase());
    expect(ChangeItemBody.parse({ labelId: id }).labelId).toBe(id.toLowerCase());
  });

  it('a change names what changes; a label needs a name of 1 to 24 and one of the four colours', () => {
    expect(ChangeItemBody.safeParse({}).success).toBe(false);
    expect(ChangeItemBody.parse({ labelId: null })).toEqual({ labelId: null });
    const id = '7b0e3c9e-5d0a-4a52-9a43-0d1f6f1f0001';
    expect(NewLabelBody.parse({ id, name: ' Exam ', colour: 'teal' })).toEqual({ id, name: 'Exam', colour: 'teal' });
    expect(NewLabelBody.safeParse({ id, name: ' ', colour: 'teal' }).success).toBe(false);
    expect(NewLabelBody.safeParse({ id, name: 'x'.repeat(25), colour: 'teal' }).success).toBe(false);
    expect(NewLabelBody.safeParse({ id, name: 'Exam', colour: 'red' }).success).toBe(false);
  });
});
