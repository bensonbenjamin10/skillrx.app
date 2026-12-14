import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { INK_POINTS_SHOWN_MAX, INK_STROKES_SHOWN_MAX, type InkChangeBody, type InkChangeResponse, type InkResponse, type InkSummaryResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { INK_PRINT_SCHEME, PlaceReadService } from '../../content';
import { type BlocksAt, changeBodyKey, inkFits, judgeChange, type Shown, shownInk } from '../domain/ink';
import { RateWindow } from '../domain/rate-window';
import { INK, type Ink } from '../repository/ink';

/** Changes one doctor may send in a minute before the weighted rate (part 5): a guard against a runaway app. */
export const INK_CHANGES_PER_MINUTE = 240;

const gone = () => new AppError('NOT_FOUND', 'This topic is not available.');
const unique = <T>(xs: Iterable<T>): T[] => [...new Set(xs)];

/** The list's ETag: her ink counter, the live version its `fits` were judged against, and the print scheme. */
export const inkEtag = (rev: number, liveVersion: number): string => `"${rev}.${liveVersion}.${INK_PRINT_SCHEME}"`;

/**
 * A doctor's handwriting on a note (R1-24b, Pen plan v2.1). Ink is hers alone: Rx never writes it, nothing here is
 * reading (the meter is not asked) and no note text is kept: content gives each block's print (PlaceReadService), so
 * the list can tell ink on a changed block (shown dimmed beside it). The only service that reads ink.
 */
@Injectable()
export class InkService {
  private readonly writes = new RateWindow(INK_CHANGES_PER_MINUTE, 60_000);

  constructor(
    @Inject(INK) private readonly ink: Ink,
    @Inject(PlaceReadService) private readonly notes: PlaceReadService,
  ) {}

  /** Her strokes that show on the live note, each judged against it; 404 when the note is not live. */
  async list(doctorId: string, slug: string): Promise<{ etag: string; body: InkResponse }> {
    const { rev, liveVersion, shown, fits, frames } = await this.view(doctorId, slug);
    const strokes = shown.map(({ stroke: s, anchor }, i) => ({
      id: s.id,
      block: s.block,
      section: s.section,
      after: s.after,
      tool: s.tool,
      colour: s.colour,
      size: s.size,
      space: s.space,
      points: s.points,
      frame: s.changeId,
      version: anchor.version,
      fits: fits[i]!,
      at: s.createdAt.toISOString(),
    }));
    const used = { strokes: shown.length, points: shown.reduce((n, s) => n + s.stroke.pointCount, 0) };
    const body = { topic: slug, rev, liveVersion, limit: { strokes: INK_STROKES_SHOWN_MAX, points: INK_POINTS_SHOWN_MAX }, used, frames, strokes };
    return { etag: inkEtag(rev, liveVersion), body };
  }

  /** For "My marks": per block with ink, the strokes that show and how many are dimmed. Typed notes come with part 6. */
  async summary(doctorId: string, slug: string): Promise<InkSummaryResponse> {
    const { rev, shown, fits } = await this.view(doctorId, slug);
    const blocks = new Map<string, { block: string; section: string; strokes: number; dimmed: number }>();
    shown.forEach(({ stroke: s }, i) => {
      const b = blocks.get(s.block) ?? { block: s.block, section: s.section, strokes: 0, dimmed: 0 };
      b.strokes += 1;
      if (!fits[i]) b.dimmed += 1;
      blocks.set(s.block, b);
    });
    return { topic: slug, rev, blocks: [...blocks.values()], notes: 0 };
  }

  /**
   * Apply, undo or redo one change. Its first arrival is judged and kept; later sends only move `step` and `applied`.
   * The first send of an id counts against the minute; an Undo or Redo of a change held here never does.
   */
  async change(doctorId: string, changeId: string, body: InkChangeBody, now = new Date()): Promise<InkChangeResponse> {
    const key = changeBodyKey(body);
    const bodyHash = key ? createHash('sha256').update(key).digest('hex') : null;
    const held = await this.ink.change(doctorId, changeId);
    if (!held) this.guard(doctorId, now);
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

  /** What shows on the live note, with `fits` per stroke and the frames of the changes that added them. */
  private async view(doctorId: string, slug: string) {
    const note = await this.ink.note(doctorId, slug);
    const shown: Shown[] = shownInk(note.strokes, note.changes, note.items);
    const live = await this.notes.inkBlocks(slug, unique(shown.map((s) => s.stroke.block)));
    if (!live || live.liveVersion === null) throw gone();
    const fits = shown.map((s) => inkFits(s.anchor, live.blocks.get(s.stroke.block)?.print));
    const frames = unique(shown.map((s) => s.stroke.changeId)).flatMap((id) => {
      const frame = note.changes.get(id)?.frame;
      return frame ? [{ id, ...frame }] : [];
    });
    return { rev: note.rev, liveVersion: live.liveVersion, shown, fits, frames };
  }

  private guard(doctorId: string, now: Date): void {
    if (this.writes.take(doctorId, now.getTime())) return;
    log.warn('LEARNING_INK_RATE_LIMITED', 'too many ink changes in a minute');
    throw new AppError('RATE_LIMITED', 'That is a lot of changes in a minute. Wait a moment and try again.');
  }
}
