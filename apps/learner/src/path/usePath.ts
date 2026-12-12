import type { PathPlan, PathProfile } from '@skillrx/contracts';
import { type TabLoad, useTabLoad } from '../states/useTabLoad';

export interface PathData {
  /** Null: onboarding is not finished, or the goal can no longer be planned. */
  plan: PathPlan | null;
  name: string | null;
  segment: PathProfile['segment'];
  /** The doctor finished onboarding: a null plan then means their goal needs a change (the switch), not onboarding. */
  finished: boolean;
}

export type PathLoad = TabLoad<PathData>;

/** The doctor's whole plan by week as the server laid it, with their name and stage for the header (`useTabLoad`). */
export function usePath() {
  return useTabLoad<PathData>('path', async (client) => {
    const [{ plan }, me, { profile }] = await Promise.all([client.path.plan(), client.identity.me(), client.path.getProfile()]);
    return { plan, name: me.displayName, segment: profile?.segment ?? null, finished: !!profile?.completedAt };
  });
}
