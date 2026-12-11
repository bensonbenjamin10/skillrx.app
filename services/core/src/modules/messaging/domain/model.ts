import type { PushPlatform } from '@skillrx/contracts';

/** A device that can receive push notifications, as stored. */
export interface PushDeviceRecord {
  id: string;
  doctorId: string;
  platform: PushPlatform;
  createdAt: Date;
  lastSeenAt: Date;
}
