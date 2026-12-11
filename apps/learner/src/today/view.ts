import type { TodayLoad } from './useToday';

/**
 * Which state Today shows (board "States"): the loading shapes, offline or an error with Try again, onboarding for a
 * doctor who has not finished it, the switch for a finished doctor whose goal can no longer be planned, or the plan,
 * with the offline card over it while the device has no network.
 */
export type TodayView =
  | { kind: 'loading' }
  | { kind: 'failed' }
  | { kind: 'onboarding' }
  | { kind: 'needsGoal' }
  | { kind: 'ready'; offline: boolean };

export function todayView(load: TodayLoad, online: boolean): TodayView {
  if (load.state === 'loading') return { kind: 'loading' };
  if (load.state === 'failed') return { kind: 'failed' };
  if (!load.data.today) return load.data.finished ? { kind: 'needsGoal' } : { kind: 'onboarding' };
  return { kind: 'ready', offline: !online };
}
