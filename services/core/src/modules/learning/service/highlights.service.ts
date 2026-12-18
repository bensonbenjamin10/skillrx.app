import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { HIGHLIGHTS_PER_TOPIC_MAX, type Highlight, type HighlightsRemovedResponse, type HighlightsResponse, type KeepHighlightsBody, type KeepHighlightsResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { PlaceReadService } from '../../content';
import { bodyKey, fitsNow, highlightView, labelOf, lookOf, type MarkOutcome, namedLook, placeOf, type StoredHighlight } from '../domain/highlights';
import { INK_COST } from '../domain/ink';
import { TokenBucket } from '../domain/token-bucket';
import { HIGHLIGHTS, type Highlights, type StoredBatch } from '../repository/highlights';
import { RX_ASKS, type RxAsks } from '../repository/rx-asks';

/**
 * The guard on keeps and removals: ink's weighted rate (Pen plan v2.1 N-M6), one mark or one removal costing as one
 * change, so the pen's queued word marks flush at the pace its strokes do. A guard against a runaway app, not a product limit.
 */
export const HIGHLIGHT_MARK_COST = INK_COST.change;

const gone = () => new AppError('NOT_FOUND', 'This topic is not available.');
const clash = () => new AppError('CONFLICT', 'Those marks were already sent differently. Try again.');

/**
 * A doctor's own highlights in a note (R1-51; ADR-0009 §3). "Keep them" under an Ask Rx answer turns Rx's marks into
 * highlights in one call, and the toast's Undo takes that call back; the doctor's own highlighter uses the same
 * route. A highlight is a place: content says whether the live note has it and fingerprints the words under a range
 * (PlaceReadService), so no note text is kept here, nothing is reading, and the meter is never asked.
 */
@Injectable()
export class HighlightsService {
  private readonly writes = new TokenBucket(INK_COST.perMinute, INK_COST.burst);

  constructor(
    @Inject(HIGHLIGHTS) private readonly highlights: Highlights,
    @Inject(PlaceReadService) private readonly notes: PlaceReadService,
    @Inject(RX_ASKS) private readonly asks: RxAsks,
  ) {}

  /** Every highlight of the doctor's in the note, each judged against the live version. */
  async list(doctorId: string, slug: string): Promise<HighlightsResponse> {
    const rows = await this.highlights.list(doctorId, slug);
    const live = await this.notes.places(slug, rows);
    if (!live) throw gone();
    return { topic: slug, version: live.version, highlights: rows.map((h, i) => highlightView(h, fitsNow(h, live.places[i]))), limit: HIGHLIGHTS_PER_TOPIC_MAX };
  }

  async keep(doctorId: string, batchId: string, body: KeepHighlightsBody, now = new Date()): Promise<KeepHighlightsResponse> {
    const bodyHash = createHash('sha256').update(bodyKey(body)).digest('hex');
    // A call sent again is answered first: it must not fail for a reason its first send did not have (the minute's
    // limit, an ask since purged).
    const prior = await this.highlights.batch(batchId);
    if (prior) return this.again(prior, doctorId, bodyHash);
    this.guard(doctorId, now, body.marks.length);
    if (body.origin.by === 'rx') await this.ownAsk(doctorId, body.origin.turn, body.topic);
    const marks = body.marks.map((m) => ({ n: m.n, place: placeOf(m.anchor), label: labelOf(body.origin, m.label), id: m.id ?? null, look: lookOf(m), names: namedLook(body.origin.by, m) }));
    const live = await this.notes.places(
      body.topic,
      marks.map((m) => m.place),
    );
    if (!live) throw gone();
    const call = {
      id: batchId,
      doctorId,
      topicSlug: body.topic,
      topicVersion: live.version,
      bodyHash,
      origin: body.origin.by,
      askId: body.origin.by === 'rx' ? body.origin.turn : null,
      marks,
      now: live.version === body.version ? live.places : null,
      max: HIGHLIGHTS_PER_TOPIC_MAX,
    };
    let done = await this.highlights.keep({ ...call, unfit: null }, now);
    // Near the limit: what no longer fits is not counted, so content is asked which those are, and the call is made again.
    if (done.kind === 'near') done = await this.highlights.keep({ ...call, unfit: await this.unfit(doctorId, body.topic) }, now);
    if (done.kind === 'near') throw new AppError('INTERNAL', 'the note stayed near its limit with the unfit highlights known');
    if (done.kind === 'existing') return this.again(done.batch, doctorId, bodyHash);
    if (done.kind === 'conflict') throw this.conflict();
    const count = (reason: string) => done.outcome.filter((o) => o.reason === reason).length;
    log.info('HIGHLIGHTS_KEPT', 'highlights kept', {
      origin: body.origin.by,
      sent: marks.length,
      added: done.outcome.filter((o) => o.id && !o.already).length,
      already: done.outcome.filter((o) => o.already).length,
      noteChanged: count('noteChanged'),
      place: count('place'),
      limit: count('limit'),
      idTaken: count('idTaken'),
      restyled: done.outcome.filter((o) => o.was).length,
    });
    // What was just kept, and what was already there and counted as kept, fits by the rule that kept it.
    return answer(done.outcome, new Map(done.rows.map((h) => [h.id, highlightView(h, true)])));
  }

  /**
   * Undo of a keep. Not counted against the minute: the Undo of a call must never be the call that is refused. An
   * Undo of an id never seen writes a record (it may be ahead of its call), so that one is counted.
   */
  async undo(doctorId: string, batchId: string, now = new Date()): Promise<HighlightsRemovedResponse> {
    if (!(await this.highlights.batch(batchId))) this.guard(doctorId, now);
    const { removed, restored } = await this.highlights.undo(batchId, doctorId, now);
    log.info('HIGHLIGHTS_UNDONE', 'a keep was undone', { removed, restored });
    return { removed, ...(restored ? { restored } : {}) };
  }

  async remove(doctorId: string, id: string, now = new Date()): Promise<HighlightsRemovedResponse> {
    this.guard(doctorId, now);
    return { removed: await this.highlights.remove(id, doctorId, now) };
  }

  /**
   * The same call sent again: its stored answer, and nothing written. Another doctor's id, or another body under the
   * same id, is a clash. A highlight removed since is left out; a call that was undone (also before it arrived)
   * answers with nothing kept and nothing dropped.
   */
  private async again(prior: StoredBatch, doctorId: string, bodyHash: string): Promise<KeepHighlightsResponse> {
    if (prior.doctorId !== doctorId) throw this.conflict();
    if (prior.undoneAt) return { kept: [], dropped: [] };
    if (prior.bodyHash !== bodyHash || !prior.outcome || !prior.topicSlug) throw this.conflict();
    const rows = await this.highlights.byIds(doctorId, prior.outcome.flatMap((o) => (o.id ? [o.id] : [])));
    const live = await this.notes.places(prior.topicSlug, rows);
    return answer(prior.outcome, new Map(rows.map((h, i) => [h.id, highlightView(h, fitsNow(h, live?.places[i]))])));
  }

  /** `turn` must be the doctor's own ask about this note: the record of where a mark came from is kept honest. */
  private async ownAsk(doctorId: string, turn: string, topic: string): Promise<void> {
    const ask = await this.asks.byId(turn);
    if (!ask || ask.doctorId !== doctorId || ask.topicSlug !== topic) throw new AppError('VALIDATION_FAILED', 'That is not an answer about this note.', [{ path: 'origin.turn', message: 'not an ask of yours about this topic' }]);
  }

  /**
   * The doctor's highlights in the note that no longer fit: they are not drawn, so they do not count against the
   * note's limit. Asked of content only when the write finds the limit near (a note rarely holds hundreds).
   */
  private async unfit(doctorId: string, slug: string): Promise<Set<string>> {
    const rows = await this.highlights.list(doctorId, slug);
    const live = await this.notes.places(slug, rows);
    return new Set(rows.filter((h: StoredHighlight, i) => !fitsNow(h, live?.places[i])).map((h) => h.id));
  }

  private conflict(): AppError {
    log.warn('HIGHLIGHTS_CONFLICT', 'a keep reused an id for another call');
    return clash();
  }

  private guard(doctorId: string, now: Date, marks = 1): void {
    if (this.writes.take(doctorId, HIGHLIGHT_MARK_COST * marks, now.getTime())) return;
    log.warn('HIGHLIGHTS_RATE_LIMITED', 'too many highlight changes in a minute');
    throw new AppError('RATE_LIMITED', 'That is a lot of changes in a minute. Wait a moment and try again.', undefined, { retryAfterSeconds: 60 });
  }
}

/** The reply, in the order sent: each kept mark with its highlight (one removed since is left out), each dropped one with why. */
function answer(outcome: readonly MarkOutcome[], views: ReadonlyMap<string, Highlight>): KeepHighlightsResponse {
  const kept = outcome.flatMap((o) => {
    const highlight = o.id ? views.get(o.id) : undefined;
    return highlight ? [{ n: o.n, highlight, already: o.already, ...(o.was ? { restyled: true } : {}) }] : [];
  });
  return { kept, dropped: outcome.flatMap((o) => (o.reason ? [{ n: o.n, reason: o.reason }] : [])) };
}
