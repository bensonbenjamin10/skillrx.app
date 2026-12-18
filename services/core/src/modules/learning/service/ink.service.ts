import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { INK_POINTS_SHOWN_MAX, INK_STROKES_SHOWN_MAX, type InkChangeBody, type InkChangeResponse, type InkResponse, type InkSummaryResponse, type InkSyncBody, type InkSyncResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { INK_PRINT_SCHEME, PlaceReadService } from '../../content';
import { type BlocksAt, changeBodyKey, INK_COST, inkChangeCost, inkFits, judgeChange, shownInk } from '../domain/ink';
import { TokenBucket } from '../domain/token-bucket';
import { SECTION_NOTES, type SectionNotes } from '../repository/section-notes';
import { INK, type Ink } from '../repository/ink';

const gone = () => new AppError('NOT_FOUND', 'This topic is not available.');
const unique = <T>(xs: Iterable<T>): T[] => [...new Set(xs)];

/** The list's ETag: her ink counter, the live version its `fits` were judged against, and the print scheme. */
export const inkEtag = (rev: number, liveVersion: number): string => `"${rev}.${liveVersion}.${INK_PRINT_SCHEME}"`;

/** If-None-Match by weak comparison (RFC 9110): `W/` is ignored (an edge that compresses weakens tags), `*` matches. */
export const etagMatches = (header: string | undefined, etag: string): boolean =>
  !!header && header.split(',').some((t) => {
    const tag = t.trim();
    return tag === '*' || tag.replace(/^W\//, '') === etag;
  });

/** The points a stroke's string adds: two varints a point, each ending on a byte under 0x80 (the format byte aside). */
export const pointsIn = (text: string): number => {
  const bytes = Buffer.from(text, 'base64url');
  let ends = 0;
  for (let i = 1; i < bytes.length; i++) if (bytes[i]! < 0x80) ends += 1;
  return Math.ceil(ends / 2);
};

/**
 * A doctor's handwriting on a note (R1-24b, Pen plan v2.1). Ink is hers alone: Rx never writes it, nothing here is
 * reading (the meter is not asked) and no note text is kept: content gives each block's print (PlaceReadService), so
 * the list can tell ink on a changed block (shown dimmed beside it). The only service that reads ink.
 */
@Injectable()
export class InkService {
  private readonly writes = new TokenBucket(INK_COST.perMinute, INK_COST.burst);

  constructor(
    @Inject(INK) private readonly ink: Ink,
    @Inject(PlaceReadService) private readonly notes: PlaceReadService,
    @Inject(SECTION_NOTES) private readonly typed: SectionNotes,
  ) {}

  /**
   * Her strokes that show on the live note, each judged against it; 404 when the note is not live. `body` is null when
   * `seen` (If-None-Match) holds the ETag: that answer reads her counter and the note's versions only (M2).
   */
  async list(doctorId: string, slug: string, seen?: string): Promise<{ etag: string; body: InkResponse | null }> {
    const rev = await this.ink.rev(doctorId, slug);
    const now = await this.notes.inkBlocks(slug, []);
    if (!now || now.liveVersion === null) throw gone();
    const etag = inkEtag(rev, now.liveVersion);
    if (etagMatches(seen, etag)) return { etag, body: null };
    const { liveVersion, shown: heads, fits: judged, frames } = await this.view(doctorId, slug);
    const points = await this.ink.points(doctorId, heads.map((s) => s.stroke.id));
    const kept = heads.flatMap((s, i) => (points.has(s.stroke.id) ? [{ ...s, points: points.get(s.stroke.id)!, fits: judged[i]! }] : []));
    const strokes = kept.map(({ stroke: s, anchor, points, fits }) => ({
      id: s.id,
      block: s.block,
      section: s.section,
      after: s.after,
      tool: s.tool,
      colour: s.colour,
      size: s.size,
      space: s.space,
      ...(s.side ? { side: s.side } : {}),
      points,
      frame: s.changeId,
      version: anchor.version,
      fits,
      at: s.createdAt.toISOString(),
    }));
    const used = { strokes: kept.length, points: kept.reduce((n, s) => n + s.stroke.pointCount, 0) };
    const body = { topic: slug, rev, liveVersion, limit: { strokes: INK_STROKES_SHOWN_MAX, points: INK_POINTS_SHOWN_MAX }, used, frames, strokes };
    return { etag, body };
  }

  /** For "My marks": per block with ink, the strokes that show, how many are dimmed and how many are margin notes (R1-183), and her typed notes counted (R1-24c). */
  async summary(doctorId: string, slug: string): Promise<InkSummaryResponse> {
    const rev = await this.ink.rev(doctorId, slug);
    const { shown, fits } = await this.view(doctorId, slug);
    const blocks = new Map<string, { block: string; section: string; strokes: number; dimmed: number; margin: number }>();
    shown.forEach(({ stroke: s }, i) => {
      const b = blocks.get(s.block) ?? { block: s.block, section: s.section, strokes: 0, dimmed: 0, margin: 0 };
      b.strokes += 1;
      if (!fits[i]) b.dimmed += 1;
      if (s.side) b.margin += 1;
      blocks.set(s.block, b);
    });
    return { topic: slug, rev, blocks: [...blocks.values()], notes: await this.typed.count(doctorId, slug) };
  }

  /**
   * Apply, undo or redo one change. Its first arrival is judged and kept; later sends only move `step` and `applied`.
   * The first send of an id is charged to the weighted guard; an Undo or Redo of a change held here never is.
   */
  async change(doctorId: string, changeId: string, body: InkChangeBody, now = new Date()): Promise<InkChangeResponse> {
    const key = changeBodyKey(body);
    const bodyHash = key ? createHash('sha256').update(key).digest('hex') : null;
    const held = await this.ink.change(doctorId, changeId);
    if (!held) this.guard(doctorId, inkChangeCost(body, (body.add ?? []).reduce((n, a) => n + pointsIn(a.points), 0)), now);
    let at: BlocksAt = { known: false, blocks: new Map() };
    if (bodyHash && !held?.bodyHash && (!held || body.step > held.step)) {
      const kept = await this.ink.strokesOf(doctorId, body.keep ?? []);
      const blocks = unique([...(body.add ?? []).map((a) => a.block), ...[...kept.values()].filter((k) => k.topicSlug === body.topic).map((k) => k.block)]);
      const answer = await this.notes.inkBlocks(body.topic, blocks, body.version);
      if (!answer) throw gone();
      at = { known: answer.at.known, blocks: answer.blocks };
    }
    const r = await this.ink.send({ doctorId, changeId, body, bodyHash, judge: (state) => judgeChange(changeId, body, at, state, now), now });
    if (r.kind === 'conflict') {
      log.warn('LEARNING_INK_CONFLICT', 'an ink change reused an id for another body or note');
      throw new AppError('CONFLICT', 'That change was already sent differently.');
    }
    const dropped = [...(r.change.outcome ?? []), ...r.gone];
    if (r.kind === 'done') {
      const by = (why: string) => dropped.filter((d) => d.why === why).length;
      log.info('LEARNING_INK_CHANGED', 'an ink change was sent', {
        applied: r.change.applied,
        step: r.change.step,
        added: (body.add?.length ?? 0) - dropped.filter((d) => body.add?.some((a) => a.id === d.id)).length,
        erased: body.erase?.length ?? 0,
        hidden: body.hide?.length ?? 0,
        kept: body.keep?.length ?? 0,
        dropped: dropped.length,
        limit: by('limit'),
        invalid: by('invalid'),
        gone: by('gone'),
      });
    }
    return { applied: r.change.applied, step: r.change.step, rev: r.rev, dropped };
  }

  /**
   * Changes queued offline, run in order, each as a lone PUT would run it, in its own transaction (N-M2). A change
   * refused for its id (CONFLICT) or its note (NOT_FOUND) is an error in its place and the rest go on. The guard stops
   * the call where it runs out: the reply says where to resume, and when that is the first change the call is a 429.
   */
  async sync(doctorId: string, body: InkSyncBody, now = new Date()): Promise<InkSyncResponse> {
    const results: InkSyncResponse['results'] = [];
    for (const [i, { id, change }] of body.changes.entries()) {
      try {
        results.push({ id, ok: true, answer: await this.change(doctorId, id, change, now) });
      } catch (e) {
        if (!(e instanceof AppError)) throw e;
        if (e.code === 'RATE_LIMITED' && i > 0) return { results, resumeAt: i, retryAfterSeconds: 60 };
        if (e.code !== 'CONFLICT' && e.code !== 'NOT_FOUND') throw e;
        results.push({ id, ok: false, error: e.code });
      }
    }
    log.info('LEARNING_INK_SYNCED', 'queued ink changes were sent', { changes: body.changes.length, errors: results.filter((r) => !r.ok).length });
    return { results };
  }

  /** What shows on the live note (without points), with `fits` per stroke and the frames of the changes that added them. */
  private async view(doctorId: string, slug: string) {
    const note = await this.ink.note(doctorId, slug);
    const shown = shownInk(note.strokes, note.changes, note.items);
    const live = await this.notes.inkBlocks(slug, unique(shown.map((s) => s.stroke.block)));
    if (!live || live.liveVersion === null) throw gone();
    const fits = shown.map((s) => inkFits(s.anchor, live.blocks.get(s.stroke.block)?.print));
    const frames = unique(shown.map((s) => s.stroke.changeId)).flatMap((id) => {
      const frame = note.changes.get(id)?.frame;
      return frame ? [{ id, ...frame }] : [];
    });
    return { liveVersion: live.liveVersion, shown, fits, frames };
  }

  private guard(doctorId: string, cost: number, now: Date): void {
    if (this.writes.take(doctorId, cost, now.getTime())) return;
    log.warn('LEARNING_INK_RATE_LIMITED', 'too much ink in a minute', { cost });
    throw new AppError('RATE_LIMITED', 'That is a lot of changes in a minute. Wait a moment and try again.', undefined, { retryAfterSeconds: 60 });
  }
}
