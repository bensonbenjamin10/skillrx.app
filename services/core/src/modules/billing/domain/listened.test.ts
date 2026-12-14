import { describe, expect, it } from 'vitest';
import { countSpan, onServerClock, SPAN_MAX_AGE_DAYS, uncoveredSeconds } from './listened';

const NOW = new Date('2026-12-14T10:00:00Z');
const ago = (s: number) => new Date(NOW.getTime() - s * 1000);
const span = (fromAgo: number, secs: number) => ({ start: ago(fromAgo), end: ago(fromAgo - secs) });

describe('an offline span on the server clock (R1-25 P4)', () => {
  it('moves the start by the device’s skew, and keeps seconds that have passed', () => {
    // The device's clock runs 2 minutes fast: it says it sent at 10:02 and the span started at 9:32.
    const sentAt = new Date(NOW.getTime() + 120_000);
    expect(onServerClock(new Date('2026-12-14T09:32:00Z'), 600, sentAt, NOW)).toEqual({ start: new Date('2026-12-14T09:30:00Z'), seconds: 600 });
  });

  it('a span that starts after the device sent it is future; one still running is cut to now', () => {
    expect(onServerClock(new Date(NOW.getTime() + 60_000), 60, NOW, NOW)).toEqual({ drop: 'future' });
    expect(onServerClock(ago(100), 900, NOW, NOW)).toEqual({ start: ago(100), seconds: 100 });
    expect(onServerClock(NOW, 60, NOW, NOW)).toEqual({ drop: 'future' });
  });

  it('a span older than 7 days is too old', () => {
    expect(onServerClock(ago(SPAN_MAX_AGE_DAYS * 86_400 + 1), 60, NOW, NOW)).toEqual({ drop: 'too_old' });
    expect(onServerClock(ago(SPAN_MAX_AGE_DAYS * 86_400 - 60), 60, NOW, NOW)).toMatchObject({ seconds: 60 });
  });
});

describe('what a span counts', () => {
  it('time another span covers counts once, however many cover it', () => {
    expect(uncoveredSeconds(span(600, 300), [])).toBe(300);
    expect(uncoveredSeconds(span(600, 300), [span(700, 200)])).toBe(200); // overlaps the first 100 s
    expect(uncoveredSeconds(span(600, 300), [span(550, 100), span(500, 100)])).toBe(150);
    expect(uncoveredSeconds(span(600, 300), [span(700, 120), span(650, 400)])).toBe(0); // both neighbours
    expect(uncoveredSeconds(span(600, 300), [span(900, 100)])).toBe(300); // ended before
  });

  it('never past what is left of the day; says why it counted less', () => {
    expect(countSpan(span(600, 300), 300, [], 900)).toEqual({ counted: 300, reason: null });
    expect(countSpan(span(600, 300), 300, [], 120)).toEqual({ counted: 120, reason: 'over_allowance' });
    expect(countSpan(span(600, 300), 300, [], 0)).toEqual({ counted: 0, reason: 'over_allowance' });
    expect(countSpan(span(600, 300), 300, [span(700, 200)], 900)).toEqual({ counted: 200, reason: 'overlap' });
  });
});
