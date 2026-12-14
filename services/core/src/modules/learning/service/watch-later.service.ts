import { Inject, Injectable } from '@nestjs/common';
import {
  WATCH_LATER_MAX,
  type AddWatchLaterBody,
  type AddWatchLaterResponse,
  type UndoWatchLaterResponse,
  type WatchLaterItemResponse,
  type WatchLaterListResponse,
  type WatchLaterRemovedResponse,
} from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { WatchMediaReadService } from '../../content';
import { type AddAsk, addedRow, listed, sameBlock, type MediaFacts, type StoredWatch, watchView } from '../domain/watch-later';
import { RateWindow } from '../domain/rate-window';
import { WATCH_LATER, type WatchLater } from '../repository/watch-later';

/** How many adds, Undos, marks and removals one doctor may send in a minute (a guard against a runaway app, not a product limit). */
export const WATCH_LATER_WRITES_PER_MINUTE = 60;

const notLive = () => new AppError('NOT_FOUND', 'This topic is not available.');

/**
 * Watch later (R1-25 P6; server plan §7; ADR-0008 §7 as amended by ADR-0028): the videos and active lessons a doctor
 * means to come back to, per note. Listen adds what it passes and cannot play ("Added to Watch later." with Undo); she
 * can add one by hand; the end-of-note card and My marks read the note's list; she marks an item watched or removes it.
 * Content says which blocks of the live note are videos and lessons (WatchMediaReadService: titles and lengths only, so
 * nothing here is reading and the meter is never asked). A republish that drops an item's block keeps the item, `gone`.
 */
@Injectable()
export class WatchLaterService {
  private readonly writes = new RateWindow(WATCH_LATER_WRITES_PER_MINUTE, 60_000);

  constructor(
    @Inject(WATCH_LATER) private readonly items: WatchLater,
    @Inject(WatchMediaReadService) private readonly media: WatchMediaReadService,
  ) {}

  /** Her list for the live note (what waits and what she watched); 404 when the note is not live. */
  async list(doctorId: string, slug: string): Promise<WatchLaterListResponse> {
    const live = await this.media.liveMedia(slug);
    if (!live) throw notLive();
    const items = listed(await this.items.inNote(doctorId, slug), live.media);
    return { topic: slug, version: live.version, items, waiting: items.filter((i) => i.state === 'waiting').length, limit: WATCH_LATER_MAX };
  }

  /**
   * Adds a video or lesson of the live note; a send again of the same add (by its id) is the same call. An add that was
   * undone (also by an Undo that came first), changed nothing, or was replaced by a later add never writes again: it is
   * answered `added: false` with the item as it is now (PR 197 review M1, L3).
   */
  async add(doctorId: string, slug: string, blockId: string, body: AddWatchLaterBody, now = new Date()): Promise<AddWatchLaterResponse> {
    const ask: AddAsk = { doctorId, topicSlug: slug, blockId, addId: body.id, source: body.source };
    // A send again (a lost reply) is answered as the item is now, before the note is asked or the guard charged.
    const [prior, spent] = await Promise.all([this.items.byAddId(body.id), this.items.spent(body.id)]);
    if (prior && sameBlock(prior, ask)) return { item: await this.view(prior), added: !spent?.undoneAt };
    if (prior || (spent && !sameBlock(spent, ask))) throw this.conflict();
    const at = await this.media.mediaAt(slug, blockId);
    if (at.kind === 'none') throw notLive();
    if (at.kind === 'absent') throw notMedia('not a block of the live version');
    if (at.kind === 'notMedia') throw notMedia('not a video or an active lesson');
    const live = new Map([[at.media.blockId, at.media]]);
    if (spent) return this.spentAnswer(ask, at.media, at.version, live, now);
    this.guard(doctorId, now);
    const done = await this.items.add(ask, at.media, at.version, WATCH_LATER_MAX, now);
    if (done.kind === 'conflict') throw this.conflict();
    if (done.kind === 'limit') {
      log.warn('LEARNING_WATCH_LATER_LIMIT', 'a doctor reached the Watch later limit', { max: WATCH_LATER_MAX });
      throw new AppError('WATCH_LATER_LIMIT', `You have ${WATCH_LATER_MAX} waiting in Watch later. Watch or remove one to add another.`);
    }
    if (done.kind === 'spent') return { item: done.row ? watchView(done.row, live) : undoneView(ask, at.media, at.version, live, now), added: false };
    if (done.added) log.info('LEARNING_WATCH_LATER_ADDED', `topic ${slug}`, { kind: done.row.kind, source: body.source });
    return { item: watchView(done.row, live), added: done.added };
  }

  /**
   * Undo of one add, by its id. Always answered; `undone: false` when there was nothing to undo. Never refused by the
   * write guard: the caption's Undo is never the call that is refused (review L1; as highlights hold).
   */
  async undo(doctorId: string, slug: string, blockId: string, addId: string, now = new Date()): Promise<UndoWatchLaterResponse> {
    const undone = await this.items.undo({ doctorId, topicSlug: slug, blockId, addId }, now);
    if (undone) log.info('LEARNING_WATCH_LATER_UNDONE', `topic ${slug}`);
    return { undone };
  }

  /** Marks a waiting item watched. 404 when it is not in her list. */
  async watched(doctorId: string, slug: string, blockId: string, now = new Date()): Promise<WatchLaterItemResponse> {
    this.guard(doctorId, now);
    const row = await this.items.watched(doctorId, slug, blockId, now);
    if (!row) throw new AppError('NOT_FOUND', 'That is not in your Watch later.');
    return { item: await this.view(row) };
  }

  /** Takes an item out of her list; answered the same when it was not there. */
  async remove(doctorId: string, slug: string, blockId: string, now = new Date()): Promise<WatchLaterRemovedResponse> {
    this.guard(doctorId, now);
    await this.items.remove(doctorId, slug, blockId, now);
    return { removed: true };
  }

  /** One item as the live note has it now (for a note that is not live, with its kept words and `gone`). */
  private async view(row: StoredWatch): Promise<AddWatchLaterResponse['item']> {
    const live = await this.media.liveMedia(row.topicSlug);
    return watchView(row, live ? new Map<string, MediaFacts>(live.media.map((m) => [m.blockId, m])) : null);
  }

  /** A spent add's answer: the item at that block as it is now, or, when she has none there, the add as undone. */
  private async spentAnswer(ask: AddAsk, media: MediaFacts, version: number, live: ReadonlyMap<string, MediaFacts>, now: Date): Promise<AddWatchLaterResponse> {
    const row = (await this.items.inNote(ask.doctorId, ask.topicSlug)).find((r) => r.blockId === ask.blockId);
    return { item: row ? watchView(row, live) : undoneView(ask, media, version, live, now), added: false };
  }

  private conflict(): AppError {
    log.warn('LEARNING_WATCH_LATER_CONFLICT', 'a Watch later add id was sent for another doctor or block');
    return new AppError('CONFLICT', 'That add belongs to something else.');
  }

  private guard(doctorId: string, now: Date): void {
    if (this.writes.take(doctorId, now.getTime())) return;
    log.warn('LEARNING_WATCH_LATER_RATE_LIMITED', 'too many Watch later changes in a minute');
    throw new AppError('RATE_LIMITED', 'That is a lot of changes in a minute. Wait a moment and try again.', undefined, { retryAfterSeconds: 60 });
  }
}

/** An add undone before it came, with no item at its block: the live facts, read `undone` (nothing is written). */
function undoneView(ask: AddAsk, media: MediaFacts, version: number, live: ReadonlyMap<string, MediaFacts>, now: Date) {
  return watchView({ ...addedRow(ask, media, version, null, now), state: 'undone' }, live);
}

function notMedia(why: string): AppError {
  return new AppError('VALIDATION_FAILED', 'That is not a video or lesson of this note.', [{ path: 'blockId', message: why }]);
}
