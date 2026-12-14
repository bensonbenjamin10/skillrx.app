import { describe, expect, it } from 'vitest';
import type { NoteToastLine } from '../NoteToast';
import { makeSlotOwner, makeTurns } from './cardSlot';

/** A stand-in for the reader's slot (`useSelectionActions`' say): records the new line, then tells the one it replaced. */
function slot() {
  let standing: { line: NoteToastLine; gone?: () => void } | null = null;
  const said: Array<string | null> = [];
  const say = (line: NoteToastLine | null, gone?: () => void) => {
    const was = standing;
    standing = line ? { line, gone } : null;
    said.push(line ? line.text : null);
    was?.gone?.();
  };
  const other = (text: string) => say({ kind: 'toast', text });
  return { say, other, said, now: () => standing?.line.text ?? null };
}
const line = (text: string): NoteToastLine => ({ kind: 'toast', text });

describe('Save as card in the reader slot', () => {
  it('two lines in a row: taking the second away clears it (review M2)', () => {
    const s = slot();
    const owner = makeSlotOwner(s.say);
    owner.put(line('one'));
    owner.put(line('two'));
    expect(owner.owns()).toBe(true);
    owner.put(null);
    expect(s.now()).toBeNull();
  });
  it('never clears another owner’s line', () => {
    const s = slot();
    const owner = makeSlotOwner(s.say);
    owner.put(line('ours'));
    s.other('Highlighted.');
    expect(owner.owns()).toBe(false);
    owner.put(null);
    expect(s.now()).toBe('Highlighted.');
  });
});

describe('answers in order, per concept', () => {
  it('a late answer is not the newest for its concept; another concept has its own turns', () => {
    const turn = makeTurns();
    const save = turn('cn');
    const undo = turn('cn');
    const gca = turn('gca');
    expect(save()).toBe(false);
    expect(undo()).toBe(true);
    expect(gca()).toBe(true);
  });
});
