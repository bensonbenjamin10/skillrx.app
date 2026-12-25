import { ApiCallError } from '@skillrx/api-client';
import { network } from '../network/status';
import { OFFLINE, onboardingError, UNREACHABLE } from '../onboarding/errors';
import { OFFLINE_LINE } from '../open/moods';

/** Board OP18, "No network, the plan": her answers are kept; the plan builds when she is back. */
export const PLAN_OFFLINE = { title: 'Your plan needs the internet', body: 'Your answers are kept. It builds when you’re back online.' };

/** The plan could not be made: no network (OP18's card), or the shared words for anything else. */
export function startError(e: unknown, online: boolean = network.online()): string {
  if (e instanceof ApiCallError && (e.code === 'NETWORK' || e.code === 'TIMEOUT') && !online) return PLAN_OFFLINE.title;
  return onboardingError(e, online);
}

/** What Rx says when her plan could not be made: her answers are safe where SkillRx did not answer, else the shared words. */
export const failLine = (message: string): string => ([PLAN_OFFLINE.title, OFFLINE, UNREACHABLE].includes(message) ? OFFLINE_LINE : message);
