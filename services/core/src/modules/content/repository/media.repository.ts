import { Inject, Injectable } from '@nestjs/common';
import { type PictureAsset, pictureKey } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { media } from '@skillrx/db/schema/content';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { ImageVariant, MediaKind, MediaRecord, MediaStatus } from '../domain/media';
import { writeAudit } from './audit.repository';
import type { MediaLibrary } from './media';
import type { Actor } from './topics';

type Row = typeof media.$inferSelect;

const toRecord = (r: Row): MediaRecord => ({
  id: r.id,
  kind: r.kind as MediaKind,
  status: r.status as MediaStatus,
  sha256: r.sha256,
  width: r.width,
  height: r.height,
  bytes: r.bytes,
  contentType: r.contentType,
  variants: r.variants as ImageVariant[],
  provenance: r.provenance as MediaRecord['provenance'],
  createdAt: r.createdAt,
  updatedAt: r.updatedAt,
});

@Injectable()
export class DrizzleMedia implements MediaLibrary {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async byId(id: string): Promise<MediaRecord | null> {
    const [r] = await this.handle.db.select().from(media).where(eq(media.id, id)).limit(1);
    return r ? toRecord(r) : null;
  }

  async bySha(sha256: string): Promise<MediaRecord | null> {
    const [r] = await this.handle.db.select().from(media).where(eq(media.sha256, sha256)).limit(1);
    return r ? toRecord(r) : null;
  }

  async create(r: Omit<MediaRecord, 'createdAt' | 'updatedAt'>, actor: Actor, now: Date): Promise<boolean> {
    return this.handle.db.transaction(async (tx) => {
      const inserted = await tx
        .insert(media)
        .values({ ...r, createdBy: actor.doctorId, createdAt: now, updatedAt: now })
        .onConflictDoNothing()
        .returning({ id: media.id });
      if (!inserted.length) return false;
      await writeAudit(tx, actor, { action: 'media.import', target: r.id, version: null, detail: { kind: r.kind, sha256: r.sha256, width: r.width, height: r.height, licence: r.provenance.licence } }, now);
      return true;
    });
  }

  async list(limit: number): Promise<MediaRecord[]> {
    const rows = await this.handle.db.select().from(media).orderBy(desc(media.createdAt), desc(media.id)).limit(limit);
    return rows.map(toRecord);
  }

  async heldPictures(assets: PictureAsset[]): Promise<Set<string>> {
    if (!assets.length) return new Set();
    const rows = await this.handle.db
      .select({ sha256: media.sha256, width: media.width, height: media.height })
      .from(media)
      .where(and(eq(media.kind, 'image'), eq(media.status, 'ready'), inArray(media.sha256, [...new Set(assets.map((a) => a.sha256))])));
    return new Set(rows.map((r) => pictureKey({ sha256: r.sha256, width: r.width ?? 0, height: r.height ?? 0 })));
  }
}
