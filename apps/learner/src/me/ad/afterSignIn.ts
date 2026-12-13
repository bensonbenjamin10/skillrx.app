import type { SessionValue } from '../../session/context';
import { leaveFlash } from '../../states/flash';
import { TOAST_SIGNED_UP_OFF, TOAST_STAYS_OFF } from './copy';

const WAIT_MS = 3000;

/**
 * The toast on the first screen after the code (spec rules 6 and 8). A new account she turned off in the notice:
 * "Ad measurement is off. Change it in Me." An account that exists and has it off (the screen could not show that
 * before the code was checked): "Ad measurement stays off for your account.", each time. Slow or failed, no toast.
 */
export async function adToastAfterSignIn(client: SessionValue['client'], isNew: boolean, allowedAtSignIn: boolean): Promise<void> {
  if (isNew) {
    if (!allowedAtSignIn) leaveFlash(TOAST_SIGNED_UP_OFF);
    return;
  }
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), WAIT_MS));
  const me = await Promise.race([client.identity.me().catch(() => null), timeout]);
  if (me?.adMeasurement && !me.adMeasurement.allowed) leaveFlash(TOAST_STAYS_OFF);
}
