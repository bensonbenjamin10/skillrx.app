import { describe, expect, it, vi } from 'vitest';
import { CARD_COPY, saveFault, savedLine, undoFault } from './cardLines';

describe('Save as card lines', () => {
  it('offers Undo only on a card made now', () => {
    const undo = vi.fn();
    const made = savedLine(true, undo);
    expect(made).toMatchObject({ kind: 'toast', text: CARD_COPY.added, action: { label: 'Undo' } });
    made.action!.onPress(false);
    expect(undo).toHaveBeenCalledWith(false);
    expect(savedLine(false, undo)).toEqual({ kind: 'toast', text: CARD_COPY.already });
    expect(savedLine(true, undo, true).keys).toBe(true);
  });

  it('tries a failed save again, except when the concept has no home', () => {
    expect(saveFault('NETWORK')).toEqual({ text: CARD_COPY.saveFailed, again: true });
    expect(saveFault('INTERNAL')).toEqual({ text: CARD_COPY.saveFailed, again: true });
    expect(saveFault('NOT_FOUND')).toEqual({ text: CARD_COPY.noHome, again: false });
  });

  it('offers Set aside when the card is in use, Try again otherwise, and nothing when the card is gone already', () => {
    expect(undoFault('CONFLICT')).toEqual({ text: CARD_COPY.used, next: 'aside' });
    expect(undoFault('NETWORK')).toEqual({ text: CARD_COPY.undoFailed, next: 'again' });
    expect(undoFault('NOT_FOUND')).toBeNull();
  });
});
