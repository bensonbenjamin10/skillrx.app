import { describe, expect, it } from 'vitest';
import { chipCorner } from './chipCorner';

const box = { width: 390, height: 242 };

describe('the zoom chip corner', () => {
  it('sits bottom-right when no pin is there', () => {
    expect(chipCorner([{ x: 0.5, y: 0.2 }], box)).toBe('bottom-right');
  });
  it('moves to a free corner when a pin is under it', () => {
    expect(chipCorner([{ x: 0.92, y: 0.9 }], box)).toBe('bottom-left');
    expect(chipCorner([{ x: 0.92, y: 0.9 }, { x: 0.1, y: 0.9 }], box)).toBe('top-right');
  });
  it('takes the corner covering fewest when none is free', () => {
    const pins = [{ x: 0.9, y: 0.9 }, { x: 0.85, y: 0.85 }, { x: 0.1, y: 0.9 }, { x: 0.9, y: 0.1 }, { x: 0.1, y: 0.1 }];
    expect(chipCorner(pins, box)).toBe('bottom-left');
  });
});
