import type { PushPlatform } from '@skillrx/contracts';
import type { PushDeviceRecord } from '../domain/model';

/** Port: the devices Rx can push to. Implemented by devices.repository.ts. */
export interface PushDevices {
  /**
   * Registers a push token for a doctor, in one statement: a new token is inserted; a known one is refreshed
   * (`last_seen_at`) and, when another doctor held it, moves to this one (one app install, one doctor at a time).
   */
  register(doctorId: string, platform: PushPlatform, token: string, now: Date): Promise<PushDeviceRecord>;
  /** Every push token of these doctors. */
  tokensOf(doctorIds: readonly string[]): Promise<Array<{ doctorId: string; token: string }>>;
  /** Deletes these tokens (signed out, or reported dead by the push service). Returns how many were deleted. */
  remove(tokens: readonly string[]): Promise<number>;
  /**
   * Deletes each token the push service later reported dead, unless the app registered it again after that message
   * (`last_seen_at` later than `sentAt`). Returns how many were deleted.
   */
  removeStale(items: ReadonlyArray<{ token: string; sentAt: Date }>): Promise<number>;
  /** Deletes this token only while it is registered to this doctor (sign-out). Returns whether one was deleted. */
  removeOf(doctorId: string, token: string): Promise<boolean>;
}
export const PUSH_DEVICES = Symbol('PUSH_DEVICES');
