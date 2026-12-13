import type { SavedItem } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { changed, choiceKey, choicesOf, keptChoice, filled, nameCount, namedLabel, nameKey, nameLine, newColour, rereads, saveBody, savedSection, saveFault, saveLabel, suggestionLine, SUGGESTED_LABELS, targetOf, typedLine, typedName, undoFault, withItem, withLabel, withoutItem } from './model';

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
    // A suggestion not taken yet is still on offer beside a label that was one (rule 12), so it stays chosen;
    expect(keptChoice('new:Confusing', own)).toBe('new:Confusing');
    // not beside a label the doctor named, or with four labels.
    expect(keptChoice('new:Confusing', [{ id: 'b', name: 'Viva', colour: 'amber' }])).toBeNull();
    expect(keptChoice('new:Confusing', [])).toBe('new:Confusing');
    expect(keptChoice(null, own)).toBeNull();
  });
  it('finds the section when it is saved already, in this note only, and starts the sheet from it', () => {
    const t = targetOf(topic, blocks, 'p3')!;
    const mine = item();
    expect(savedSection({ items: [item({ id: 'x', kind: 'question', anchor: 'h3' }), item({ id: 'y', topic: { slug: 'other', title: 'Other' } }), mine] }, t)).toBe(mine);
    expect(savedSection({ items: [] }, t)).toBeNull();
    // The note's opening is saved under the anchor ''.
    const opening = item({ id: 'o', anchor: '', fromBlock: 'p0' });
    expect(savedSection({ items: [mine, opening] }, targetOf(topic, blocks, 'p0')!)).toBe(opening);
    const own = [{ id: mine.labelId!, name: 'Night before', colour: 'purple' as const }];
    // The sheet's first answer fills it from the saved item, under what the doctor typed while it loaded.
    expect(filled({ label: null, line: '' }, { items: [mine], labels: own }, t, true)).toEqual({ label: mine.labelId, line: 'GCA + vision: steroids now' });
    expect(filled({ label: null, line: 'typed while loading' }, { items: [mine], labels: own }, t, true).line).toBe('typed while loading');
    expect(filled({ label: null, line: 'mine' }, { items: [], labels: [] }, t, true)).toEqual({ label: null, line: 'mine' });
    // Read again: what is chosen stays, a label let go of stays let go, and a deleted label is dropped.
    expect(filled({ label: null, line: 'x' }, { items: [mine], labels: own }, t, false)).toEqual({ label: null, line: 'x' });
    expect(filled({ label: mine.labelId, line: '' }, { items: [], labels: own }, t, false, true).label).toBeNull();
  });
  it('sends the block, the label and the line; a blank line is none; the line is one line of 80 at most', () => {
    const t = targetOf(topic, blocks, 'p3')!;
    expect(saveBody(t, null, '  ')).toEqual({ kind: 'section', topic: topic.slug, block: 'p3', labelId: null, line: null });
    expect(saveBody(t, 'a', ' steroids now ')).toMatchObject({ labelId: 'a', line: 'steroids now' });
    expect(typedLine('a\nb\tc')).toBe('a b c');
    // A paste may hold what the server takes for no part of one line: every control character and line break goes.
    expect(typedLine('a\u0000b\u2028c\u2029d\u0085e\u007ff')).toBe('a b c d e f');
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
    expect(saveFault('SAVED_LIMIT', 'save')).toBe('limit');
    expect(saveFault('NOT_FOUND', 'save')).toBe('gone');
    // The saved item was removed on another device: the sheet reads again and becomes a new save.
    expect(saveFault('NOT_FOUND', 'change')).toBe('unsaved');
    expect(saveFault('LABEL_LIMIT', 'label')).toBe('labels');
    // The new label's id was used: the same amber line, and "Try again" sends a new id (rule 8).
    expect(saveFault('CONFLICT', 'label')).toBe('fault');
    expect(saveFault('CONFLICT', 'save')).toBe('fault');
    // The server names the field it refused: the block is no longer in the note, or the label was deleted.
    expect(saveFault('VALIDATION_FAILED', 'save', ['block'])).toBe('gone');
    expect(saveFault('VALIDATION_FAILED', 'change', ['labelId'])).toBe('labelGone');
    expect(saveFault('VALIDATION_FAILED', 'save', ['line'])).toBe('fault');
    expect(saveFault('NETWORK', 'save')).toBe('fault');
    expect(saveFault('RATE_LIMITED', 'save')).toBe('fault');
    expect(['labels', 'labelGone', 'unsaved'].map((f) => rereads(f as 'labels'))).toEqual([true, true, true]);
    expect(rereads('fault')).toBe(false);
  });
  it('says why an Undo of Remove could not be done', () => {
    expect(undoFault('NOT_FOUND', 300)).toEqual({ text: 'It could not be brought back. You can save it again from the note.', again: false });
    expect(undoFault('SAVED_LIMIT', 300).text).toBe('You have 300 saved. Remove one, then save this again.');
    expect(undoFault('NETWORK', 300)).toEqual({ text: 'Could not undo. Try again.', again: true });
  });
});

describe('labels in the save sheet (the pill’s Save and Highlight spec, rules 1 to 12)', () => {
  const night = { id: 'a', name: 'Night before', colour: 'purple' as const };
  const ward = { id: 'b', name: 'Ward round', colour: 'amber' as const };
  const viva = { id: 'c', name: 'Viva', colour: 'amber' as const };
  it('keeps showing the suggestions not taken, until the doctor names a label or has four', () => {
    expect(choicesOf([night]).map(choiceKey)).toEqual(['a', 'new:Ward round', 'new:Confusing']);
    expect(choicesOf([{ ...night, name: ' night BEFORE' }, ward]).map(choiceKey)).toEqual(['a', 'b', 'new:Confusing']);
    expect(choicesOf([night, viva])).toEqual([night, viva]);
    const four = [night, ward, { id: 'd', name: 'Confusing', colour: 'blue' as const }, { id: 'e', name: 'Night before', colour: 'teal' as const }];
    expect(choicesOf(four)).toBe(four);
  });
  it('says which chips are suggestions', () => {
    expect(suggestionLine(choicesOf([]))).toBe('Suggestions. Save with one to make it yours.');
    expect(suggestionLine(choicesOf([night]))).toBe('Ward round and Confusing are suggestions. Save with one to make it yours.');
    expect(suggestionLine(choicesOf([night, ward]))).toBe('Confusing is a suggestion. Save with it to make it yours.');
    expect(suggestionLine(choicesOf([night, viva]))).toBeNull();
  });
  it('gives a new label the first colour none of the doctor’s labels uses', () => {
    expect(newColour([])).toBe('purple');
    expect(newColour([night])).toBe('amber');
    expect(newColour([night, viva])).toBe('blue');
    expect(newColour([night, viva, { id: 'd', name: 'x', colour: 'blue' }])).toBe('teal');
  });
  it('holds a typed name to one line of 24, and counts from 20 without the spaces at its ends', () => {
    expect(typedName('  Viva\nprep')).toBe('Viva prep');
    expect(typedName('Viva\u2028prep\u0007')).toBe('Viva prep ');
    expect(typedName('Night before the DM exam and more')).toBe('Night before the DM exam');
    expect(nameCount('Night before the DM')).toBeNull();
    expect(nameCount('Night before the DM e ')).toBe('21 of 24');
    expect(nameCount('Night before the DM exam')).toBe('24 of 24');
  });
  it('reads a typed name: blank, one the doctor has, a suggestion on offer, or a new one', () => {
    expect(namedLabel('   ', [night])).toEqual({ kind: 'blank' });
    expect(namedLabel(' night before ', [night])).toEqual({ kind: 'has', choice: night });
    expect(nameLine(namedLabel('NIGHT BEFORE', [night]))).toBe('You already have “Night before”. This goes there.');
    // A suggestion on offer typed by hand is that suggestion, in its colour; no second label of the name is made.
    expect(namedLabel('ward round', [night])).toEqual({ kind: 'has', choice: SUGGESTED_LABELS[1] });
    expect(nameLine(namedLabel('ward round', [night]))).toBe('Your new label is made when you save.');
    expect(namedLabel(' Viva ', [night])).toEqual({ kind: 'new', name: 'Viva', colour: 'amber' });
    // Once the doctor has named a label, the suggestions are not on offer: the same words are a new label.
    expect(namedLabel('Ward round', [night, viva])).toEqual({ kind: 'new', name: 'Ward round', colour: 'blue' });
    expect(nameKey(' Viva ')).toBe(nameKey('VIVA'));
  });
  it('finds the label a save goes under: a chip, a suggestion to make, a name to make, or none', () => {
    expect(saveLabel({ naming: false, name: 'Viva', label: 'a' }, [night])).toEqual({ id: 'a', make: null });
    expect(saveLabel({ naming: false, name: '', label: null }, [night])).toEqual({ id: null, make: null });
    expect(saveLabel({ naming: false, name: '', label: 'new:Confusing' }, [night])).toEqual({ id: null, make: { name: 'Confusing', colour: 'blue' } });
    expect(saveLabel({ naming: true, name: ' Viva ', label: 'a' }, [night])).toEqual({ id: null, make: { name: 'Viva', colour: 'amber' } });
    // A name the doctor has goes there; a suggestion typed by hand is made as the suggestion.
    expect(saveLabel({ naming: true, name: 'night before', label: null }, [night])).toEqual({ id: 'a', make: null });
    expect(saveLabel({ naming: true, name: 'confusing', label: null }, [night])).toEqual({ id: null, make: { name: 'Confusing', colour: 'blue' } });
    // A blank name is as "Back to labels": the chip chosen before, or none (rule 7).
    expect(saveLabel({ naming: true, name: '  ', label: 'a' }, [night])).toEqual({ id: 'a', make: null });
    expect(saveLabel({ naming: true, name: '', label: null }, [night])).toEqual({ id: null, make: null });
    // A suggestion that is no longer on offer is not made.
    expect(saveLabel({ naming: false, name: '', label: 'new:Confusing' }, [night, viva])).toEqual({ id: null, make: null });
  });
  it('shows a change at once in the list on screen', () => {
    const list = { items: [item()], labels: [night], hidden: 0, limits: { labels: 4, items: 300 } };
    const other = item({ id: '1b0e3f0c-3d5e-4a51-9a53-1c5a4a3b2c1d', anchor: 'h1' });
    expect(withItem(list, other).items.map((i) => i.anchor)).toEqual(['h1', 'h3']);
    expect(withItem(list, item({ line: 'new' })).items).toEqual([item({ line: 'new' })]);
    expect(withoutItem(list, item().id).items).toEqual([]);
    expect(withLabel(list, ward).labels).toEqual([night, ward]);
    expect(withLabel(list, { ...night, name: 'Eve' }).labels).toEqual([{ ...night, name: 'Eve' }]);
  });
});
