import type { PathProfile, Today } from '@skillrx/contracts';
import type { LoadFailure } from '../states/failure';
import { type TabLoad, useTabLoad } from '../states/useTabLoad';

export type TodayFailure = LoadFailure;

export interface TodayData {
  /** Null: onboarding is not finished. */
  today: Today | null;
  name: string | null;
  segment: PathProfile['segment'];
  /** The doctor finished onboarding: a null Today then means their goal needs a change (the switch), not onboarding. */
  finished: boolean;
}

export type TodayLoad = TabLoad<TodayData>;

/**
 * Today as the server planned it, with the doctor's name and stage for the header. How it loads and reloads (retry,
 * refresh, coming back into focus, back online, and starting from the plan it last showed): `useTabLoad`.
 */
export function useToday() {
  return useTabLoad<TodayData>('today', async (client) => {
    const [{ today }, me, { profile }] = await Promise.all([client.path.today(), client.identity.me(), client.path.getProfile()]);
    return { today, name: me.displayName, segment: profile?.segment ?? null, finished: !!profile?.completedAt };
  });
}
