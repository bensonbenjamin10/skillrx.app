import { describe, expect, it } from 'vitest';
import { dayAt, dayContaining, MIN_DAY_HOURS, nextDay, zonedInstant } from './day';

describe('reading days', () => {
  it('in India a day runs from 6 am to 6 am IST', () => {
    const d = dayAt(new Date('2026-12-11T10:00:00Z'), 'Asia/Kolkata', 6); // 15:30 IST
    expect(d).toMatchObject({ localDate: '2026-12-11', timezone: 'Asia/Kolkata' });
    expect(d.startsAt.toISOString()).toBe('2026-12-11T00:30:00.000Z');
    expect(d.endsAt.toISOString()).toBe('2026-12-12T00:30:00.000Z');
  });

  it('before the start hour it is still yesterday’s day; at the start hour a new one begins', () => {
    expect(dayAt(new Date('2026-12-11T00:29:59Z'), 'Asia/Kolkata', 6).localDate).toBe('2026-12-10'); // 05:59:59 IST
    expect(dayAt(new Date('2026-12-11T00:30:00Z'), 'Asia/Kolkata', 6).localDate).toBe('2026-12-11'); // 06:00 IST
  });

  it('cuts days in the doctor’s own zone, across a DST change', () => {
    const ny = dayAt(new Date('2026-03-08T15:00:00Z'), 'America/New_York', 6); // the spring-forward day
    expect(ny.localDate).toBe('2026-03-08');
    expect(ny.startsAt.toISOString()).toBe('2026-03-08T10:00:00.000Z'); // 6 am EDT
    expect(ny.endsAt.toISOString()).toBe('2026-03-09T10:00:00.000Z');
    expect(zonedInstant('2026-01-15', 6, 'America/New_York').toISOString()).toBe('2026-01-15T11:00:00.000Z'); // EST
  });

  it('an unknown zone counts as India', () => {
    expect(dayAt(new Date('2026-12-11T10:00:00Z'), 'Mars/Olympus', 6).timezone).toBe('Asia/Kolkata');
  });

  it('a midnight start hour cuts at local midnight', () => {
    expect(dayAt(new Date('2026-12-10T18:30:00Z'), 'Asia/Kolkata', 0).startsAt.toISOString()).toBe('2026-12-10T18:30:00.000Z');
  });

  it('a new day never starts before the last one ended: moving the zone cannot buy a second day', () => {
    // The doctor's day opened in India; they then switch the profile to a zone 13.5 hours ahead, where it is "tomorrow".
    const last = dayAt(new Date('2026-12-11T10:00:00Z'), 'Asia/Kolkata', 6);
    const now = new Date('2026-12-11T20:00:00Z');
    const moved = nextDay(now, 'Pacific/Kiritimati', 6, last);
    expect(moved.startsAt.getTime()).toBeGreaterThanOrEqual(last.endsAt.getTime());
    expect(nextDay(now, 'Asia/Kolkata', 6, null).startsAt.toISOString()).toBe('2026-12-11T00:30:00.000Z');
  });

  it('every day lasts at least 20 h, so hopping zones earns at most one credit per 20 h', () => {
    const zones = ['Pacific/Kiritimati', 'Pacific/Pago_Pago', 'Asia/Kolkata', 'America/New_York', 'Pacific/Honolulu', 'Asia/Tokyo'];
    let last: { startsAt: Date; endsAt: Date } | null = null;
    const start = new Date('2026-12-01T00:00:00Z').getTime();
    const hours = 24 * 10;
    let credits = 0;
    for (let h = 0; h < hours; h++) {
      const now = new Date(start + h * 3_600_000);
      if (last && now < last.endsAt) continue; // the day still runs: no new credit
      const next: { startsAt: Date; endsAt: Date } = nextDay(now, zones[h % zones.length]!, 6, last);
      expect(next.startsAt.getTime()).toBeLessThanOrEqual(now.getTime());
      expect(next.endsAt.getTime()).toBeGreaterThan(now.getTime());
      expect(next.endsAt.getTime() - next.startsAt.getTime()).toBeGreaterThanOrEqual(MIN_DAY_HOURS * 3_600_000);
      if (last) expect(next.startsAt.getTime() - last.startsAt.getTime()).toBeGreaterThanOrEqual(MIN_DAY_HOURS * 3_600_000);
      last = next;
      credits++;
    }
    // Ten days of hopping every hour: no more credits than 20 h days allow, and nowhere near one an hour.
    expect(credits).toBeLessThanOrEqual(Math.ceil(hours / MIN_DAY_HOURS));
  });

  it('a day that follows one opened under another hour (6 am, before D-56) starts where that one ended and ends at 4 am: 22 hours', () => {
    // The arithmetic only. That the open day runs to its own stored end is the meter service's test ("when the hour the day turns at changes").
    // A day opened under the 6 am rule: 06:00 on the 11th to 06:00 on the 12th, IST.
    const last = { startsAt: new Date('2026-12-11T00:30:00Z'), endsAt: new Date('2026-12-12T00:30:00Z') };
    // 06:10 on the 12th, now with 4 am: the new day starts where the last ended, never before, and ends at 4 am.
    const d = nextDay(new Date('2026-12-12T00:40:00Z'), 'Asia/Kolkata', 4, last);
    expect(d.localDate).toBe('2026-12-12');
    expect(d.startsAt.toISOString()).toBe('2026-12-12T00:30:00.000Z');
    expect(d.endsAt.toISOString()).toBe('2026-12-12T22:30:00.000Z');
  });

  it('a zone change an hour before the new zone’s 6 am runs on to the following 6 am', () => {
    // India's day ended at 00:30Z; the doctor is now in New York (6 am EST = 11:00Z), at 10:00Z.
    const last = dayAt(new Date('2026-12-10T10:00:00Z'), 'Asia/Kolkata', 6);
    const d = nextDay(new Date('2026-12-11T10:00:00Z'), 'America/New_York', 6, last);
    expect(d.startsAt.toISOString()).toBe('2026-12-11T00:30:00.000Z');
    expect(d.endsAt.toISOString()).toBe('2026-12-12T11:00:00.000Z');
  });

  it('a traveller from Delhi to New York gets one long day, then New York days', () => {
    let last: { startsAt: Date; endsAt: Date } = dayAt(new Date('2026-12-10T03:00:00Z'), 'Asia/Kolkata', 6);
    // Lands in New York at 05:00Z on the 11th (midnight there), after the Delhi day ended at 00:30Z.
    last = nextDay(new Date('2026-12-11T05:00:00Z'), 'America/New_York', 6, last);
    expect(last.startsAt.toISOString()).toBe('2026-12-11T00:30:00.000Z');
    expect(last.endsAt.toISOString()).toBe('2026-12-12T11:00:00.000Z');
    const after = nextDay(new Date('2026-12-12T12:00:00Z'), 'America/New_York', 6, last);
    expect(after.startsAt.toISOString()).toBe('2026-12-12T11:00:00.000Z');
    expect(after.endsAt.toISOString()).toBe('2026-12-13T11:00:00.000Z');
  });
});

describe('the day an offline span belongs to (R1-25 P4, server plan v2 M3)', () => {
  const H = 3_600_000;
  const ist = (date: string) => dayAt(new Date(`${date}T10:00:00Z`), 'Asia/Kolkata', 4);

  it('a span after the last day, with no later one: the day a beat at that time would have opened', () => {
    const last = ist('2026-12-10');
    const t = new Date('2026-12-12T06:00:00Z');
    const d = dayContaining(t, 'Asia/Kolkata', 4, last, null)!;
    expect(d).toEqual(nextDay(t, 'Asia/Kolkata', 4, last));
    expect(d.localDate).toBe('2026-12-12');
    expect(dayContaining(t, 'Asia/Kolkata', 4, null, null)!.localDate).toBe('2026-12-12');
  });

  it('a span in a gap between two days: its own day in the zone, between them', () => {
    const prev = ist('2026-12-08');
    const next = ist('2026-12-12');
    const d = dayContaining(new Date('2026-12-10T06:00:00Z'), 'Asia/Kolkata', 4, prev, next)!;
    expect(d).toMatchObject({ localDate: '2026-12-10', startsAt: new Date('2026-12-09T22:30:00Z'), endsAt: new Date('2026-12-10T22:30:00Z') });
  });

  it('a gap day is clipped to its neighbours, and refused when it would start within 20 h of either (no second credit)', () => {
    // The doctor's zone moved west: yesterday's day ran long, today's started at its end. A gap of a few hours is left.
    const prev = { startsAt: new Date('2026-12-09T22:30:00Z'), endsAt: new Date('2026-12-11T05:00:00Z') };
    const next = { startsAt: new Date('2026-12-11T09:00:00Z') };
    expect(dayContaining(new Date('2026-12-11T06:00:00Z'), 'America/New_York', 4, prev, next)).toBeNull();
    // A wide gap between days far apart: the day is clipped where a neighbour reaches into it.
    const far = { startsAt: new Date('2026-12-05T22:30:00Z'), endsAt: new Date('2026-12-07T02:00:00Z') };
    const later = { startsAt: new Date('2026-12-12T22:30:00Z') };
    const d = dayContaining(new Date('2026-12-07T05:00:00Z'), 'Asia/Kolkata', 4, far, later)!;
    expect(d.startsAt).toEqual(far.endsAt);
    expect(d.startsAt.getTime() - far.startsAt.getTime()).toBeGreaterThanOrEqual(MIN_DAY_HOURS * H);
  });

  it('a span whose day would overlap both neighbours is refused', () => {
    const prev = { startsAt: new Date('2026-12-09T10:00:00Z'), endsAt: new Date('2026-12-10T08:00:00Z') };
    const next = { startsAt: new Date('2026-12-10T12:00:00Z') };
    expect(dayContaining(new Date('2026-12-10T09:00:00Z'), 'Asia/Kolkata', 4, prev, next)).toBeNull();
  });

  it('a zone change between days: the gap day is cut in the zone the doctor has now', () => {
    const prev = ist('2026-12-01');
    const next = ist('2026-12-12');
    const d = dayContaining(new Date('2026-12-05T15:00:00Z'), 'Europe/London', 4, prev, next)!;
    expect(d).toMatchObject({ timezone: 'Europe/London', localDate: '2026-12-05', startsAt: new Date('2026-12-05T04:00:00Z') });
  });

  it('across a DST change the gap day is the zone’s own day (23 h), and still holds the span', () => {
    const prev = dayAt(new Date('2026-03-05T15:00:00Z'), 'America/New_York', 4);
    const next = dayAt(new Date('2026-03-12T15:00:00Z'), 'America/New_York', 4);
    // Clocks spring forward at 2 am on 8 March: the day from 4 am on the 7th to 4 am on the 8th is 23 h.
    const t = new Date('2026-03-07T15:00:00Z');
    const d = dayContaining(t, 'America/New_York', 4, prev, next)!;
    expect(d.localDate).toBe('2026-03-07');
    expect(d.endsAt.getTime() - d.startsAt.getTime()).toBe(23 * H);
    expect(d.startsAt <= t && t < d.endsAt).toBe(true);
  });
});
