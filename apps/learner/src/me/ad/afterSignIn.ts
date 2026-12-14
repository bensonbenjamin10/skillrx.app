import type { Session } from '@skillrx/contracts';
import type { SessionValue } from '../../session/context';
import { leaveFlash } from '../../states/flash';
import { TOAST_SIGNED_UP_OFF, TOAST_STAYS_OFF } from './copy';
import { keepAdMeasurement } from './lastRead';

const WAIT_MS = 3000;

/**
 * The toast on the first screen after the code (spec rules 6 and 8). Turned off in the notice: "Ad measurement is
 * off. Change it in Me." (a new account, or one that was on and she has just turned off). An account that already had
 * it off, which the screen could not show before the code was checked: "Ad measurement stays off for your account.",
 * each time. The verify answer says the account's value; a server without it is asked once, and slow or failed means
 * no toast.
 */
export async function adToastAfterSignIn(client: SessionValue['client'], session: Session, allowedAtSignIn: boolean): Promise<void> {
  if (!allowedAtSignIn) {
    leaveFlash(TOAST_SIGNED_UP_OFF);
    return;
  }
  if (session.doctor.isNew) return;
  let allowed = session.adMeasurement?.allowed;
  if (allowed === undefined) {
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), WAIT_MS));
    const me = await Promise.race([client.identity.me().catch(() => null), timeout]);
    if (me?.adMeasurement) keepAdMeasurement(session.doctor.id, me.adMeasurement);
    allowed = me?.adMeasurement?.allowed;
  }
  if (allowed === false) leaveFlash(TOAST_STAYS_OFF);
}
