import { describe, expect, it } from 'vitest';
import { plan, type MapTopic } from './planner';
import { EMPTY_PROFILE, type ProfileState } from './profile';
import { goalOf, planStart, sameGoal, switchOf } from './switch';

const ONBOARDED = new Date('2026-12-01T05:00:00Z');
const NOW = new Date('2026-12-10T10:00:00Z');
const resident: ProfileState = {
  ...EMPTY_PROFILE,
  segment: 'resident',
  residencyYear: 1,
  specialtyId: 'general-medicine',
  examId: 'exit-exam',
  targetDate: '2028-05-15',
  targetDateSetBy: 'calendar',
  dailyMinutes: 30,
  completedAt: ONBOARDED,
};
const pg: ProfileState = { ...resident, segment: 'pg', residencyYear: null, specialtyId: null, examId: 'neet-pg', targetDate: '2027-08-15' };
describe('a switch of stage or goal', () => {
  it('a finished doctor changing stage, exam and date is a switch, counted from the plan being left', () => {
    expect(switchOf(resident, pg)).toEqual({ from: goalOf(resident), to: goalOf(pg), since: ONBOARDED });
    expect(switchOf(resident, pg)!.from).toMatchObject({ segment: 'resident', examId: 'exit-exam', targetDate: '2028-05-15' });
    const switched = { ...resident, planStartedAt: NOW };
    expect(switchOf(switched, pg)!.since).toEqual(NOW);
  });

  it('a change of year, specialty or date alone is a switch; with the daily time too, the history keeps both', () => {
    expect(switchOf(resident, { ...resident, residencyYear: 2 })).not.toBeNull();
    expect(switchOf(resident, { ...resident, targetDate: '2028-11-15' })).not.toBeNull();
    expect(switchOf(resident, { ...pg, dailyMinutes: 45 })!.to.dailyMinutes).toBe(45);
  });

  it('a daily time change alone is not a switch: the plan keeps its start, so flipping 30 → 45 → 30 resets nothing', () => {
    const faster = { ...resident, dailyMinutes: 45 as const };
    expect(switchOf(resident, faster)).toBeNull();
    expect(switchOf(faster, resident)).toBeNull();
    expect(sameGoal(goalOf(resident), goalOf(faster))).toBe(false);
  });

  it('is not a switch before onboarding is finished, or when the goal is unchanged', () => {
    expect(switchOf({ ...resident, completedAt: null }, pg)).toBeNull();
    expect(switchOf(null, pg)).toBeNull();
    // Only who set the date changed: the goal is the same, nothing is re-planned.
    const same = { ...resident, targetDateSetBy: 'doctor' as const };
    expect(switchOf(resident, same)).toBeNull();
    expect(sameGoal(goalOf(resident), goalOf(same))).toBe(true);
  });

  it('the plan in force starts at the last switch, else when onboarding finished', () => {
    expect(planStart(resident)).toEqual(ONBOARDED);
    expect(planStart({ ...resident, planStartedAt: NOW })).toEqual(NOW);
    expect(planStart(EMPTY_PROFILE)).toBeNull();
  });
});

const t = (slug: string, order: number, highYield: boolean, minutes = 12): MapTopic => ({
  slug,
  title: slug,
  chapter: { number: 1, title: 'One' },
  order,
  highYield,
  segments: [{ segment: 'pg', minutes }],
  sections: [],
  checks: 0,
});
const map = [t('fuo', 1, true), t('ie', 2, true, 14), t('aki', 3, true, 14), t('cap', 4, false, 13)];

describe('the planner after a switch', () => {
  const finished = [{ slug: 'fuo', date: '2026-12-02', readingSeconds: null }];
  const base = { topics: map, tasterSlug: 'fuo', segment: 'pg' as const, dailyMinutes: 15, today: '2026-12-10', finished };

  it('re-plans from the switch: a topic finished before it stays finished and takes no day, so nobody is behind', () => {
    const p = plan({ ...base, start: '2026-12-10' });
    expect(p.queue.find((q) => q.slug === 'fuo')).toMatchObject({ done: true, day: -1 });
    expect(p.queue.filter((q) => !q.done).map((q) => q.day)).toEqual([0, 1, 2]);
    expect(p).toMatchObject({ status: 'ready', behind: 0, finishedCount: 1, onPace: null });
    expect(p.current?.slug).toBe('ie');
  });

  it('without the switch, the same doctor on the old plan would be behind', () => {
    const p = plan({ ...base, start: '2026-12-01' });
    expect(p.behind).toBeGreaterThan(0);
    expect(p.onPace).toBe(false);
  });

  it('a topic finished on the switch day counts on the new plan', () => {
    const p = plan({ ...base, start: '2026-12-10', finished: [...finished, { slug: 'ie', date: '2026-12-10', readingSeconds: null }] });
    expect(p.queue.find((q) => q.slug === 'ie')).toMatchObject({ done: true, day: 0 });
    expect(p.status).toBe('doneToday');
  });

  it('a daily time change alone re-lays the same plan from its own start: a doctor behind stays behind', () => {
    const at30 = plan({ ...base, dailyMinutes: 30, start: '2026-12-01' });
    const at45 = plan({ ...base, dailyMinutes: 45, start: '2026-12-01' });
    const back = plan({ ...base, dailyMinutes: 30, start: '2026-12-01' });
    expect(at30.behind).toBeGreaterThan(0);
    expect(at45.behind).toBeGreaterThan(0);
    expect(back).toEqual(at30);
  });
});
