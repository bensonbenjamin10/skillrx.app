import { describe, expect, it } from 'vitest';
import { TIP_IDLE, tipShown, tipStep, type TipEvent } from './tipState';

const run = (...events: TipEvent[]) => events.reduce(tipStep, TIP_IDLE);

describe('a tab’s keys tip', () => {
  it('shows once the mouse has rested, and at once for the keyboard', () => {
    expect(tipShown(run('enter'))).toBe(false);
    expect(tipShown(run('enter', 'rest'))).toBe(true);
    expect(tipShown(run('focus'))).toBe(true);
  });
  it('goes when the mouse leaves and the keyboard is elsewhere, and a late rest shows nothing', () => {
    expect(tipShown(run('enter', 'rest', 'leave'))).toBe(false);
    expect(tipShown(run('enter', 'leave', 'rest'))).toBe(false);
    expect(tipShown(run('focus', 'blur'))).toBe(false);
    // The keyboard still on the tab keeps it after the mouse has gone.
    expect(tipShown(run('focus', 'enter', 'rest', 'leave'))).toBe(true);
  });
  it('a press or Esc hides it until the mouse and the keyboard have both left', () => {
    expect(tipShown(run('enter', 'rest', 'press'))).toBe(false);
    expect(tipShown(run('enter', 'rest', 'press', 'rest'))).toBe(false);
    expect(tipShown(run('enter', 'rest', 'press', 'focus'))).toBe(false);
    expect(tipShown(run('enter', 'rest', 'press', 'leave', 'enter', 'rest'))).toBe(true);
    expect(tipShown(run('focus', 'escape'))).toBe(false);
    expect(tipShown(run('focus', 'escape', 'blur', 'focus'))).toBe(true);
    // Esc with the mouse on the tab too: gone until both have left.
    expect(tipShown(run('focus', 'enter', 'rest', 'escape', 'blur'))).toBe(false);
    expect(tipShown(run('focus', 'enter', 'rest', 'escape', 'blur', 'leave', 'enter', 'rest'))).toBe(true);
  });
  it('a press elsewhere changes nothing', () => {
    expect(run('press')).toEqual(TIP_IDLE);
  });
});
