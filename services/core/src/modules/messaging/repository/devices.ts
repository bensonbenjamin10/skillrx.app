import type { PushPlatform } from '@skillrx/contracts';
import type { PushDeviceRecord } from '../domain/model';

/** Port: the devices Rx can push to. Implemented by devices.repository.ts. */
export interface PushDevices {
  /**
   * Registers a push token for a doctor, in one statement: a new token is inserted; a known one is refreshed
   * (`last_seen_at`) and, when another doctor held it, moves to this one (one app install, one doctor at a time).
   */
  register(doctorId: string, platform: PushPlatform, token: string, now: Date): Promise<PushDeviceRecord>;
}
export const PUSH_DEVICES = Symbol('PUSH_DEVICES');
