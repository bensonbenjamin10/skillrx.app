import type { SavedItem } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { changed, choiceKey, choicesOf, keptChoice, saveBody, savedSection, saveFault, startOf, SUGGESTED_LABELS, targetOf, typedLine, undoFault } from './model';

const topic = { slug: 'fever-of-unknown-origin', title: 'Fever of unknown origin' };
const blocks = [
  { id: 'p0', type: 'text' },
  { id: 'h1', type: 'heading', level: 1, text: '1 · What counts as FUO' },
  { id: 'p1', type: 'text' },
  { id: 'h2', type: 'heading', level: 2, text: 'Classic' },
  { id: 'p2', type: 'text' },
  { id: 'h3', type: 'heading', level: 1, text: '4 · When to treat blind' },
  { id: 'p3', type: 'list' },
];
const item = (over: Partial<SavedItem> = {}): SavedItem => ({
  id: '0b0e3f0c-3d5e-4a51-9a53-1c5a4a3b2c1d', kind: 'section', topic, anchor: 'h3', fromBlock: 'p3', title: 'When to treat blind', line: 'GCA + vision: steroids now',
  labelId: '5a0e3f0c-3d5e-4a51-9a53-1c5a4a3b2c1d', savedAt: '2026-12-13T10:00:00.000Z', state: 'ok', standing: null, ...over,
});

describe('saving a section', () => {
  it('names the section a selected block is in: the level-1 heading above it, without its number', () => {
    expect(targetOf(topic, blocks, 'p3')).toEqual({ topic, block: 'p3', section: { id: 'h3', title: 'When to treat blind' } });
    // A level-2 heading is inside its section; the heading itself is its own section.
    expect(targetOf(topic, blocks, 'p2')?.section).toEqual({ id: 'h1', title: 'What counts as FUO' });
    expect(targetOf(topic, blocks, 'h1')?.section.id).toBe('h1');
    // Above the first heading: the note's opening, named as the note.
    expect(targetOf(topic, blocks, 'p0')?.section).toEqual({ id: '', title: 'Fever of unknown origin' });
    expect(targetOf(topic, blocks, 'nope')).toBeNull();
  });
  it('offers the doctor’s own labels, and three suggestions only while they have none', () => {
    expect(choicesOf([])).toBe(SUGGESTED_LABELS);
    const own = [{ id: 'a', name: 'Exam eve', colour: 'teal' as const }];
    expect(choicesOf(own)).toBe(own);
    expect(SUGGESTED_LABELS.every((l) => l.id === null)).toBe(true);
    expect(SUGGESTED_LABELS.map(choiceKey)).toEqual(['new:Night before', 'new:Ward round', 'new:Confusing']);
    expect(choiceKey(own[0]!)).toBe('a');
  });
  it('keeps the chosen label when the labels are read again, as far as it is still there', () => {
    const own = [{ id: 'a', name: 'Night before', colour: 'purple' as const }];
    expect(keptChoice('a', own)).toBe('a');
    expect(keptChoice('gone', own)).toBeNull();
    // A suggested name the doctor turns out to have is that label of theirs.
    expect(keptChoice('new:Night before', own)).toBe('a');
    expect(keptChoice('new:Confusing', own)).toBeNull();
    expect(keptChoice('new:Confusing', [])).toBe('new:Confusing');
    expect(keptChoice(null, own)).toBeNull();
  });
  it('finds the section when it is saved already, in this note only, and starts the sheet from it', () => {
    const t = targetOf(topic, blocks, 'p3')!;
    const mine = item();
    expect(savedSection({ items: [item({ id: 'x', kind: 'question', anchor: 'h3' }), item({ id: 'y', topic: { slug: 'other', title: 'Other' } }), mine] }, t)).toBe(mine);
    expect(savedSection({ items: [] }, t)).toBeNull();
    expect(startOf(mine)).toEqual({ label: mine.labelId, line: 'GCA + vision: steroids now' });
    expect(startOf(null)).toEqual({ label: null, line: '' });
  });
  it('sends the block, the label and the line; a blank line is none; the line is one line of 80 at most', () => {
    const t = targetOf(topic, blocks, 'p3')!;
    expect(saveBody(t, null, '  ')).toEqual({ kind: 'section', topic: topic.slug, block: 'p3', labelId: null, line: null });
    expect(saveBody(t, 'a', ' steroids now ')).toMatchObject({ labelId: 'a', line: 'steroids now' });
    expect(typedLine('a\nb\tc')).toBe('a b c');
    expect(typedLine('x'.repeat(90))).toHaveLength(80);
  });
  it('"Save changes" sends only a change', () => {
    const mine = item();
    expect(changed(mine, mine.labelId, 'GCA + vision: steroids now ')).toBe(false);
    expect(changed(mine, null, mine.line!)).toBe(true);
    expect(changed(item({ line: null }), mine.labelId, '')).toBe(false);
    expect(changed(mine, mine.labelId, 'new')).toBe(true);
  });
  it('reads a failure: the limit, the note changed, the labels, or a fault that keeps what was chosen', () => {
    expect(saveFault('SAVED_LIMIT', false)).toBe('limit');
    expect(saveFault('NOT_FOUND', false)).toBe('gone');
    expect(saveFault('LABEL_LIMIT', true)).toBe('labels');
    expect(saveFault('CONFLICT', true)).toBe('labels');
    expect(saveFault('CONFLICT', false)).toBe('fault');
    expect(saveFault('NETWORK', false)).toBe('fault');
    expect(saveFault('RATE_LIMITED', false)).toBe('fault');
  });
  it('says why an Undo of Remove could not be done', () => {
    expect(undoFault('NOT_FOUND', 300)).toEqual({ text: 'It could not be brought back. You can save it again from the note.', again: false });
    expect(undoFault('SAVED_LIMIT', 300).text).toBe('You have 300 saved. Remove one, then save this again.');
    expect(undoFault('NETWORK', 300)).toEqual({ text: 'Could not undo. Try again.', again: true });
  });
});
