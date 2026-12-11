import type { Today } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { TodayLoad } from './useToday';
import { todayView } from './view';

const ready = (today: Today | null, finished = true): TodayLoad => ({ state: 'ready', data: { today, name: 'Priya', segment: 'resident', finished } });
const today = { status: 'ready' } as unknown as Today;

describe('Today states', () => {
  it('shows the loading shapes, then offline or an error with Try again', () => {
    expect(todayView({ state: 'loading' }, true)).toEqual({ kind: 'loading' });
    expect(todayView({ state: 'failed', failure: { kind: 'offline' } }, false)).toEqual({ kind: 'failed' });
  });
  it('sends an unfinished doctor to onboarding and a finished one with no plan to the switch', () => {
    expect(todayView(ready(null, false), true)).toEqual({ kind: 'onboarding' });
    expect(todayView(ready(null, true), true)).toEqual({ kind: 'needsGoal' });
  });
  it('keeps the loaded plan on screen offline, with the offline card', () => {
    expect(todayView(ready(today), true)).toEqual({ kind: 'ready', offline: false });
    expect(todayView(ready(today), false)).toEqual({ kind: 'ready', offline: true });
  });
});
