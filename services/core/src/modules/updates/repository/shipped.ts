import type { UpdateDocument } from '@skillrx/contracts';

/** Port: the updates people wrote and reviewed in the repository (`content/updates/<slug>.json`), as this build carries them. */
export interface ShippedUpdates {
  /** Every one that is a whole update. */
  all(): Promise<UpdateDocument[]>;
}
export const SHIPPED = Symbol('SHIPPED_UPDATES');
