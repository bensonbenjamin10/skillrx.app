import { Inject, Injectable } from '@nestjs/common';
import type { HeldPicture, HeldVideo } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { media } from '@skillrx/db/schema/content';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { type ImageVariant, type MediaKind, type MediaRecord, type MediaStatus, tabletBytes } from '../domain/media';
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
  provider: r.provider as MediaRecord['provider'],
  providerRef: r.providerRef,
  title: r.title,
  durationSec: r.durationSec,
  part: r.partOf === null ? null : { of: r.partOf, from: r.partFrom!, to: r.partTo!, sourceSec: r.sourceDurationSec! },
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
    const { part, ...row } = r;
    const partCols = part ? { partOf: part.of, partFrom: part.from, partTo: part.to, sourceDurationSec: part.sourceSec } : {};
    return this.handle.db.transaction(async (tx) => {
      const inserted = await tx
        .insert(media)
        .values({ ...row, ...partCols, createdBy: actor.doctorId, createdAt: now, updatedAt: now })
        .onConflictDoNothing()
        .returning({ id: media.id });
      if (!inserted.length) return false;
      await writeAudit(tx, actor, { action: 'media.import', target: `media:${r.id}`, version: null, detail: { id: r.id, kind: r.kind, sha256: r.sha256, width: r.width, height: r.height, provider: r.provider, providerRef: r.providerRef, ...(part ? { part } : {}), licence: r.provenance.licence, ...(r.provenance.agreement ? { agreement: r.provenance.agreement } : {}), ...(r.provenance.stated ? { stated: r.provenance.stated } : {}) } }, now);
      return true;
    });
  }

  async markReady(id: string, now: Date): Promise<void> {
    await this.handle.db.update(media).set({ status: 'ready', updatedAt: now }).where(and(eq(media.id, id), eq(media.status, 'processing')));
  }

  async recut(id: string, failedRef: string, ref: string, now: Date): Promise<boolean> {
    const done = await this.handle.db
      .update(media)
      .set({ providerRef: ref, status: 'processing', updatedAt: now })
      .where(and(eq(media.id, id), eq(media.status, 'unavailable'), eq(media.providerRef, failedRef)))
      .returning({ id: media.id });
    return done.length > 0;
  }

  async markUnavailable(id: string, now: Date): Promise<void> {
    await this.handle.db.update(media).set({ status: 'unavailable', updatedAt: now }).where(and(eq(media.id, id), eq(media.status, 'processing')));
  }

  async list(limit: number): Promise<MediaRecord[]> {
    const rows = await this.handle.db.select().from(media).orderBy(desc(media.createdAt), desc(media.id)).limit(limit);
    return rows.map(toRecord);
  }

  async heldPictures(sha256s: string[]): Promise<HeldPicture[]> {
    if (!sha256s.length) return [];
    const rows = await this.handle.db
      .select()
      .from(media)
      .where(and(eq(media.kind, 'image'), eq(media.status, 'ready'), inArray(media.sha256, [...new Set(sha256s)])));
    return rows.map(toRecord).map((m) => ({
      sha256: m.sha256,
      width: m.width ?? 0,
      height: m.height ?? 0,
      licence: m.provenance.licence,
      ...(m.provenance.agreement ? { agreement: m.provenance.agreement } : {}),
      credit: m.provenance.credit,
      tabletBytes: tabletBytes(m.variants),
    }));
  }

  async heldVideos(sha256s: string[]): Promise<HeldVideo[]> {
    if (!sha256s.length) return [];
    const rows = await this.handle.db
      .select()
      .from(media)
      .where(and(eq(media.kind, 'video'), inArray(media.sha256, [...new Set(sha256s)])));
    return rows.map(toRecord).map((m) => ({
      id: m.id,
      sha256: m.sha256,
      status: m.status,
      durationSec: m.durationSec ?? 0,
      licence: m.provenance.licence,
      ...(m.provenance.agreement ? { agreement: m.provenance.agreement } : {}),
      credit: m.provenance.credit,
      provider: m.provider ?? undefined,
      part: m.part ? { from: m.part.from, to: m.part.to, sourceSec: m.part.sourceSec } : null,
    }));
  }
}
