import { describe, expect, it, vi } from 'vitest';
import { makeNoteToasts as fresh, takesTap } from './noteToasts';

describe('the reader shows one toast at a time', () => {
  it('a new toast tells the one standing to go, once', () => {
    const t = fresh();
    const keep = vi.fn();
    const removal = vi.fn();
    t.take(keep);
    expect(keep).not.toHaveBeenCalled();
    t.take(removal);
    expect(keep).toHaveBeenCalledTimes(1);
    expect(removal).not.toHaveBeenCalled();
    t.take(keep);
    expect(removal).toHaveBeenCalledTimes(1);
    expect(keep).toHaveBeenCalledTimes(1);
  });
  it('the same owner taking the slot again does not end its own new toast', () => {
    const t = fresh();
    const removal = vi.fn();
    t.take(removal);
    t.take(removal);
    expect(removal).not.toHaveBeenCalled();
  });
  it('a line is said to the note’s slot while it listens, and to nobody after', () => {
    const t = fresh();
    const hear = vi.fn();
    const stop = t.listen(hear);
    t.say({ lead: 'Not removed.', text: 'The mark is still here.' });
    expect(hear).toHaveBeenCalledWith({ lead: 'Not removed.', text: 'The mark is still here.' });
    stop();
    t.say({ lead: 'Not removed.', text: 'You’re offline.' });
    expect(hear).toHaveBeenCalledTimes(1);
  });
});

describe('a line’s action', () => {
  it('takes no tap in its first 400 ms: the second tap of a double tap on the pill cannot undo what the first did', () => {
    expect(takesTap(1000, 1000)).toBe(false);
    expect(takesTap(1000, 1399)).toBe(false);
    expect(takesTap(1000, 1400)).toBe(true);
  });
});
