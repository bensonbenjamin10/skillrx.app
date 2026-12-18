import { describe, expect, it } from 'vitest';
import { pickedFrom } from './anchor';
import { createSelectionStore, selectedOn } from './selectionStore';

const at = { x: 0, top: 0, bottom: 0 };
const text = 'Diagnose first, treat second. Waiting would harm the patient.';

describe('selectedOn: how much of a part is selected (R1-169 review M1)', () => {
  it('a long press selects the whole part, which is tinted whole', () => {
    const s = createSelectionStore();
    s.set({ picked: pickedFrom({ block: 'b1' }, text)!, at });
    expect(selectedOn(s.get(), 'b1||')).toBe('all');
  });

  it('a loop round some words selects their range only, so only they are tinted', () => {
    const picked = pickedFrom({ block: 'b1' }, text, 30, 44)!;
    expect(picked.quote).toBe('Waiting would');
    expect(selectedOn({ picked, at }, 'b1||')).toBe('30-43');
  });

  it('another part, or nothing selected, is not tinted', () => {
    const picked = pickedFrom({ block: 'b1', part: 'i2' }, text, 0, 8)!;
    expect(selectedOn({ picked, at }, 'b1||')).toBe('');
    expect(selectedOn(null, 'b1||')).toBe('');
  });
});
