import { describe, expect, it } from 'vitest';
import { keepCutoffs, secondsToNextIndiaDay, WAITLIST_KEEP_DAYS, WAITLIST_SENT_KEEP_DAYS } from './waitlist';

describe("the waitlist's clock", () => {
  it('counts the seconds to midnight in India', () => {
    expect(secondsToNextIndiaDay(new Date('2027-01-10T18:29:00Z'))).toBe(60);
    expect(secondsToNextIndiaDay(new Date('2027-01-10T18:30:00Z'))).toBe(86_400);
  });
  it('keeps a listed number about 18 months, and a sent one a week', () => {
    const now = new Date('2027-01-10T00:00:00Z');
    const { listed, sent } = keepCutoffs(now);
    expect((now.getTime() - listed.getTime()) / 86_400_000).toBe(WAITLIST_KEEP_DAYS);
    expect((now.getTime() - sent.getTime()) / 86_400_000).toBe(WAITLIST_SENT_KEEP_DAYS);
    expect(WAITLIST_KEEP_DAYS).toBeGreaterThanOrEqual(540);
  });
});
