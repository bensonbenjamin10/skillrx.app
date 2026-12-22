import type { Block } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { openingOf, openNote } from './openPage';

const heading = (id: string, text: string, minutes: number) => ({ id, type: 'heading', level: 1, text, minutes }) as unknown as Block;
const words = (id: string) => ({ id, type: 'text', content: [] }) as unknown as Block;
const blocks = [heading('h1', '1 · What it is', 3), words('a'), words('b'), heading('h2', '2 · How it forms', 5), words('c'), words('d'), words('e'), words('f'), words('g'), words('h'), words('i'), heading('h3', '3 · The picture', 4), words('j')];
const row = { state: 'new' as const, minutes: 12, minutesLeft: null, stoppedAt: null, sections: ['What it is', 'How it forms', 'The picture'] };

describe('the open note beside the Library’s list', () => {
  it('names the sections from the row until the note is in', () => {
    expect(openNote(row, null, null).sections.map((s) => [s.title, s.minutes, s.read])).toEqual([['What it is', null, false], ['How it forms', null, false], ['The picture', null, false]]);
  });
  it('without the note (the daily limit), still says where she stopped', () => {
    const o = openNote({ ...row, state: 'continue', minutesLeft: 7, stoppedAt: 'How it forms' }, null, null);
    expect(o.at).toBe(1);
    expect(o.sections.map((s) => s.read)).toEqual([true, false, false]);
  });
  it('shares the note’s minutes over its sections, from the first for a note not begun', () => {
    const o = openNote(row, blocks, null);
    expect(o.at).toBe(0);
    expect(o.sections.map((s) => s.minutes)).toEqual([3, 5, 4]);
    expect(o.sections[1]!.blockId).toBe('h2');
  });
  it('ticks what is read and goes on in the section she stopped in', () => {
    const o = openNote({ ...row, state: 'continue', minutesLeft: 7 }, blocks, 'e');
    expect(o.at).toBe(1);
    expect(o.sections.map((s) => s.read)).toEqual([true, false, false]);
    expect(o.sections[1]!.minutes).toBeLessThan(5);
  });
  it('ticks every section of a note read, and starts again at its first', () => {
    const o = openNote({ ...row, state: 'read' }, blocks, 'j');
    expect(o.sections.every((s) => s.read)).toBe(true);
    expect(o.at).toBe(0);
  });
  it('shows only the first few blocks of a section', () => {
    expect(openingOf(blocks, 'h1').map((b) => b.id)).toEqual(['a', 'b']);
    expect(openingOf(blocks, 'h2')).toHaveLength(6);
  });
});
