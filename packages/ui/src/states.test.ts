import { color, radius } from '@skillrx/tokens';
import { describe, expect, it } from 'vitest';
import { APP_PALETTE, BONES, announceProps, boneStyle, paletteWith, spokenStatus } from './states';

describe('state primitives', () => {
  it('announces a failure at once and a quiet change politely', () => {
    expect(announceProps('alert', true)).toEqual({ role: 'alert', 'aria-live': 'assertive' });
    expect(announceProps('status', true)).toEqual({ role: 'status', 'aria-live': 'polite' });
    expect(announceProps('alert', false)).toEqual({ accessibilityRole: 'alert', accessibilityLiveRegion: 'assertive' });
    // Native status is spoken with announceForAccessibility instead of a live region.
    expect(announceProps('status', false)).toEqual({});
    expect(spokenStatus(["You're offline.", undefined, '3 answers waiting to sync'])).toBe("You're offline. 3 answers waiting to sync");
  });
  it('draws in the app palette from tokens unless a reader theme overrides a colour', () => {
    expect(APP_PALETTE.accent).toBe(color.teal);
    expect(APP_PALETTE.chip).toBe(color.stateChip);
    const night = paletteWith({ surface: '#2A2826', title: '#EDE8DF' });
    expect(night.surface).toBe('#2A2826');
    expect(night.accent).toBe(color.teal);
  });
  it('loads with the shapes of real blocks: every preset has a full-width line and no bone wider than the row', () => {
    for (const bones of Object.values(BONES)) {
      expect(bones.length).toBeGreaterThan(1);
      for (const b of bones) expect(parseFloat(boneStyle(b, color.skeleton).width)).toBeLessThanOrEqual(100);
    }
    expect(boneStyle({ h: 14 }, '#000')).toEqual({ height: 14, width: '100%', borderRadius: radius.xs, backgroundColor: '#000' });
  });
});
