import { describe, expect, it } from 'vitest';
import { plan, type MapTopic } from './planner';
import { EMPTY_PROFILE, type ProfileState } from './profile';
import { asSwitch, goalOf, planStart, sameGoal } from './switch';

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
const finishes = [new Date('2026-12-02T10:00:00Z'), new Date('2026-12-09T10:00:00Z')];
const since = (from: Date) => finishes.filter((d) => d >= from).length;

describe('a switch of stage or goal', () => {
  it('a finished doctor changing stage, exam and date is a switch: the plan re-starts now and the change is kept', () => {
    const r = asSwitch(resident, pg, NOW, since);
    expect(r.state.planStartedAt).toEqual(NOW);
    expect(r.change).toEqual({ from: goalOf(resident), to: goalOf(pg), topicsFinished: 2 });
    expect(r.change!.from).toMatchObject({ segment: 'resident', examId: 'exit-exam', targetDate: '2028-05-15' });
  });

  it('counts the topics finished on the plan being left, not on an earlier one', () => {
    const switched = { ...resident, planStartedAt: new Date('2026-12-05T00:00:00Z') };
    expect(asSwitch(switched, pg, NOW, since).change!.topicsFinished).toBe(1);
  });

  it('a daily time change alone is a switch too', () => {
    expect(asSwitch(resident, { ...resident, dailyMinutes: 60 }, NOW, since).change?.to.dailyMinutes).toBe(60);
  });

  it('is not a switch before onboarding is finished, or when the goal is unchanged', () => {
    const unfinished = { ...resident, completedAt: null };
    expect(asSwitch(unfinished, pg, NOW, since)).toEqual({ state: pg, change: null });
    expect(asSwitch(null, pg, NOW, since).change).toBeNull();
    // Only who set the date changed: the goal is the same, nothing is re-planned.
    const same = { ...resident, targetDateSetBy: 'doctor' as const };
    expect(asSwitch(resident, same, NOW, since)).toEqual({ state: same, change: null });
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
});
