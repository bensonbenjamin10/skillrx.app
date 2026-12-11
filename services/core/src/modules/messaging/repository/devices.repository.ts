import { Inject, Injectable } from '@nestjs/common';
import type { PushPlatform } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { pushDevices } from '@skillrx/db/schema/messaging';
import { DB } from '../../../platform/database.module';
import type { PushDeviceRecord } from '../domain/model';
import type { PushDevices } from './devices';

@Injectable()
export class DrizzlePushDevices implements PushDevices {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async register(doctorId: string, platform: PushPlatform, token: string, now: Date): Promise<PushDeviceRecord> {
    const [r] = await this.handle.db
      .insert(pushDevices)
      .values({ doctorId, platform, token, createdAt: now, lastSeenAt: now })
      .onConflictDoUpdate({ target: pushDevices.token, set: { doctorId, platform, lastSeenAt: now } })
      .returning();
    return { id: r!.id, doctorId: r!.doctorId, platform: r!.platform as PushPlatform, createdAt: r!.createdAt, lastSeenAt: r!.lastSeenAt };
  }
}
