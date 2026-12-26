import type { PlanFinishes } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { dailyTimeSet, roadOf, roadSaid } from './roadView';

const slow: PlanFinishes = {
  today: '2026-12-26',
  exam: { name: 'Exit exam', date: '2027-02-23' },
  dailyMinutes: 15,
  kind: 'slow',
  title: 'On 15 free minutes a day, you finish after your exam',
  free: { minutes: 15, by: '2027-05-13', after: true },
  withPlan: [
    { minutes: 30, by: '2027-02-24', after: true, line: 'a' },
    { minutes: 45, by: '2027-02-01', after: false, line: 'b' },
    { minutes: 60, by: '2027-01-22', after: false, line: 'c' },
  ],
  suggested: 45,
};

describe('the road on the Plans page (R1-301)', () => {
  it('stands everything in the order of its day, inside the road, at every width', () => {
    for (const width of [280, 350, 576]) {
      const r = roadOf(slow, 45, width);
      expect(r.plan.x).toBeGreaterThan(0);
      expect(r.plan.x).toBeLessThan(r.exam.x);
      expect(r.exam.x).toBeLessThan(r.free.x);
      expect(r.free.x).toBeLessThanOrEqual(width - 18);
    }
  });

  it('only the plan’s page moves when she changes the time', () => {
    const [a, b] = [roadOf(slow, 45, 350), roadOf(slow, 60, 350)];
    expect(b.plan.x).toBeLessThan(a.plan.x);
    expect({ free: b.free, exam: b.exam }).toEqual({ free: a.free, exam: a.exam });
  });

  it('puts words on the side with room, and the year on the days of a long road', () => {
    const far = roadOf({ ...slow, exam: { name: 'Exit exam', date: '2028-05-15' }, free: { minutes: 15, by: '2027-04-09', after: false } }, 60, 350);
    expect(far.plan).toMatchObject({ left: false, day: '22 Jan 2027' });
    expect(far.exam).toMatchObject({ left: true, day: '15 May 2028' });
    expect(roadOf(slow, 45, 350)).toMatchObject({ free: { left: true, day: '13 May' }, exam: { left: false, day: '23 Feb' } });
  });

  it('is said in one sentence each, with the years', () => {
    expect(roadSaid(slow, 60)).toBe('With 60 minutes a day you finish on 22 Jan 2027. On 15 free minutes, on 13 May 2027. Exit exam is on 23 Feb 2027.');
  });

  it('a plan sets the time she chose, unless it is hers already or free reading is enough', () => {
    expect(dailyTimeSet(slow, 45)).toBe(45);
    expect(dailyTimeSet({ ...slow, dailyMinutes: 45 }, 45)).toBeNull();
    expect(dailyTimeSet({ ...slow, kind: 'enough' }, 45)).toBeNull();
    expect(dailyTimeSet(null, 45)).toBeNull();
    expect(dailyTimeSet(slow, null)).toBeNull();
  });
});
