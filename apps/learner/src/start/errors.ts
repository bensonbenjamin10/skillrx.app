import { ApiCallError } from '@skillrx/api-client';
import { network } from '../network/status';
import { onboardingError } from '../onboarding/errors';

/** Board OP18, "No network, the plan": her answers are kept; the plan builds when she is back. */
export const PLAN_OFFLINE = { title: 'Your plan needs the internet', body: 'Your answers are kept. It builds when you’re back online.' };

/** The plan could not be made: no network (OP18's card), or the shared words for anything else. */
export function startError(e: unknown, online: boolean = network.online()): string {
  if (e instanceof ApiCallError && (e.code === 'NETWORK' || e.code === 'TIMEOUT') && !online) return PLAN_OFFLINE.title;
  return onboardingError(e, online);
}
