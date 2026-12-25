import type { UpdateCorrection, UpdateDocument } from '@skillrx/contracts';

/** Port: the updates people wrote and reviewed in the repository (`content/updates/<slug>.json`), as this build carries them. */
export interface ShippedUpdates {
  /** Every one that is a whole update. */
  all(): Promise<UpdateDocument[]>;
  /** What people corrected in updates that are live (`<slug>.correction.json`). */
  corrections(): Promise<UpdateCorrection[]>;
}
export const SHIPPED = Symbol('SHIPPED_UPDATES');
