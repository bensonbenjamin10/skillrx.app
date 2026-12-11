import type { ActiveEntitlement } from '../domain/model';

/** Port: doctors' plans. R1-09 adds the writes (store purchases); the meter only asks whether one is active. */
export interface Entitlements {
  /** The doctor's plan that is active at `now` (status active, period not over), the one lasting longest; or null. */
  active(doctorId: string, now: Date): Promise<ActiveEntitlement | null>;
}
export const ENTITLEMENTS = Symbol('ENTITLEMENTS');
