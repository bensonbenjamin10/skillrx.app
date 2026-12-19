import { Inject, Injectable } from '@nestjs/common';
import type { PushPlatform } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { pushDevices } from '@skillrx/db/schema/messaging';
import { and, eq, inArray, lte, or } from 'drizzle-orm';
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

  async tokensOf(doctorIds: readonly string[]): Promise<Array<{ doctorId: string; token: string }>> {
    if (!doctorIds.length) return [];
    return this.handle.db.select({ doctorId: pushDevices.doctorId, token: pushDevices.token }).from(pushDevices).where(inArray(pushDevices.doctorId, [...doctorIds]));
  }

  async remove(tokens: readonly string[]): Promise<number> {
    if (!tokens.length) return 0;
    const gone = await this.handle.db.delete(pushDevices).where(inArray(pushDevices.token, [...tokens])).returning({ id: pushDevices.id });
    return gone.length;
  }

  async removeStale(items: ReadonlyArray<{ token: string; sentAt: Date }>): Promise<number> {
    if (!items.length) return 0;
    const gone = await this.handle.db
      .delete(pushDevices)
      .where(or(...items.map((i) => and(eq(pushDevices.token, i.token), lte(pushDevices.lastSeenAt, i.sentAt)))))
      .returning({ id: pushDevices.id });
    return gone.length;
  }

  async removeOf(doctorId: string, token: string): Promise<boolean> {
    const gone = await this.handle.db
      .delete(pushDevices)
      .where(and(eq(pushDevices.token, token), eq(pushDevices.doctorId, doctorId)))
      .returning({ id: pushDevices.id });
    return gone.length > 0;
  }
}
