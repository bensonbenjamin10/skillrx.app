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
    expect(layoutFor(390, 'reader')).toEqual({ layoutClass: 'phone', gutter: 20, contentWidth: 350, asideWidth: 0 });
  });
  it('keeps a comfortable reading measure on tablet and web', () => {
    expect(layoutFor(1194, 'reader').contentWidth).toBe(680);
    expect(layoutFor(1440, 'reader').contentWidth).toBe(620);
  });
  it('never exceeds the window in a narrow split view', () => {
    expect(layoutFor(620, 'feed').contentWidth).toBe(620 - 64);
  });
  it('gives a side panel only on desktop, and takes it out of the column', () => {
    expect(layoutFor(1194, 'form', true).asideWidth).toBe(0);
    expect(layoutFor(1440, 'form', true)).toMatchObject({ asideWidth: 480, contentWidth: 520 });
    expect(layoutFor(1200, 'feed', true).contentWidth).toBe(1200 - 480 - 80);
  });
  it('gives the onboarding conversation a wider column on web only', () => {
    expect(layoutFor(1440, 'chat', true).contentWidth).toBe(620);
    expect(layoutFor(1194, 'chat', true).contentWidth).toBe(520);
  });
});
