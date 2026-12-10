import { describe, expect, it } from 'vitest';
import { layoutClassFor, layoutFor } from './layout';

describe('layout seam', () => {
  it('classes phones, tablets and desktops by window width', () => {
    expect(layoutClassFor(390)).toBe('phone');
    expect(layoutClassFor(744)).toBe('tablet'); // iPad mini portrait
    expect(layoutClassFor(1194)).toBe('tablet'); // iPad Pro 11 landscape
    expect(layoutClassFor(1440)).toBe('desktop');
  });
  it('gives the phone the full width between gutters', () => {
    expect(layoutFor(390, 'reader')).toEqual({ layoutClass: 'phone', gutter: 20, contentWidth: 350 });
  });
  it('keeps a comfortable reading measure on tablet and web', () => {
    expect(layoutFor(1194, 'reader').contentWidth).toBe(680);
    expect(layoutFor(1440, 'reader').contentWidth).toBe(620);
  });
  it('never exceeds the window in a narrow split view', () => {
    expect(layoutFor(620, 'feed').contentWidth).toBe(620 - 64);
  });
});
