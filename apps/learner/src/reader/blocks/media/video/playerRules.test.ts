import { describe, expect, it } from 'vitest';
import { createRangeStop, opensOutside, staysInPlayer } from './playerRules';

describe('a range stops once', () => {
  it('pauses at the end once, then lets the video play on; only a new request arms it again', () => {
    const stop = createRangeStop();
    stop.arm(90);
    expect([stop.tick(60), stop.tick(90.2)]).toEqual([false, true]);
    // A re-render does not arm it again: playing on past 1:30 is the doctor's choice.
    expect([stop.tick(91), stop.tick(120)]).toEqual([false, false]);
    stop.arm(null);
    expect(stop.tick(500)).toBe(false);
    stop.arm(30);
    expect(stop.tick(31)).toBe(true);
  });
});

describe('the native YouTube page', () => {
  const origin = 'https://skillrx.app';
  it('loads the embed in its frame and the page itself, and nothing else in the box', () => {
    expect(staysInPlayer('https://www.youtube-nocookie.com/embed/x', false, origin)).toBe(true);
    expect(staysInPlayer('https://skillrx.app/', true, origin)).toBe(true);
    expect(staysInPlayer('about:blank', true, origin)).toBe(true);
    // Android reports no frame: a YouTube page or a look-alike origin is the whole box leaving.
    expect(staysInPlayer('https://www.youtube.com/watch?v=x', undefined, origin)).toBe(false);
    expect(staysInPlayer('https://skillrx.app.evil.example/', true, origin)).toBe(false);
  });
  it('opens only https pages outside the app', () => {
    expect([opensOutside('https://www.youtube.com/watch?v=x'), opensOutside('intent://x'), opensOutside('javascript:alert(1)')]).toEqual([true, false, false]);
  });
});
