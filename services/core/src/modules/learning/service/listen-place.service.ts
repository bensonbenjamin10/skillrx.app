import { Inject, Injectable } from '@nestjs/common';
import type { ListeningResume, ListenPlace, ListenPlaceResponse, PutListenPlaceBody } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { READING_GATE, type ReadingGate } from '../../../platform/reading';
import { ListenOutlineService } from '../../content';
import { onServerClock } from '../domain/grading';
import { endAccepted, lastSaid, type ListenOutline, resumeOf, sentenceAt, type StoredListenPlace } from '../domain/listen-place';
import type { AnswerKey } from '../domain/model';
import { advance, furthestBlock, type Reach, reachIn } from '../domain/reach';
import { LISTEN_PLACES, type ListenPlaces } from '../repository/listen-places';
import { POSITIONS, type Positions } from '../repository/positions';

/** The date of a reading place opened by a listen save: older than any real reading save (PR 195 review L5). */
const OPENED_BY_LISTENING = new Date(0);

const placeWire = (p: StoredListenPlace): ListenPlace => ({
  version: p.topicVersion,
  sectionId: p.sectionId,
  sentenceId: p.sentenceId,
  voice: p.voice,
  at: p.at.toISOString(),
  finishedAt: p.finishedAt?.toISOString() ?? null,
});

/**
 * Where a doctor stopped listening (R1-25 P5; server plan §6, v2 L6): "Resume listening from <section>" on any device,
 * and listening to the end as proof of reading for Finish topic. A save is metered and gated like a reading position at
 * the block being said (listening's stop rule, `mode: 'listen'`), and moves the furthest block reached by the same reach
 * clock, so a doctor who only listens moves the meter's reach as a reader does.
 */
@Injectable()
export class ListenPlaceService {
  constructor(
    @Inject(LISTEN_PLACES) private readonly places: ListenPlaces,
    @Inject(POSITIONS) private readonly positions: Positions,
    @Inject(READING_GATE) private readonly access: ReadingGate,
    @Inject(ListenOutlineService) private readonly outlines: ListenOutlineService,
  ) {}

  async save(doctorId: string, slug: string, key: AnswerKey, body: PutListenPlaceBody, now = new Date()): Promise<ListenPlaceResponse> {
    const outline = await this.outline(doctorId, slug, key.version);
    const said = sentenceAt(outline, body.sectionId, body.sentenceId);
    if (!said) throw new AppError('VALIDATION_FAILED', 'That is not a sentence of this note’s Listen script.', [{ path: 'sentenceId', message: 'not in that section of the live script' }]);
    const target = key.blockIds.indexOf(said.block);
    if (target < 0) throw new AppError('VALIDATION_FAILED', 'That is not a sentence of this note.', [{ path: 'sentenceId', message: 'its block is not in the live version' }]);
    const at = onServerClock(new Date(body.at), new Date(body.sentAt), now);
    const next = await this.reachTo(doctorId, slug, key, said.block, target, now);
    const end = body.finished === true && endAccepted(outline, body.sentenceId, key.blockIds, next.index);
    if (body.finished && !end) log.info('LEARNING_LISTEN_END_NOT_ACCEPTED', `topic ${slug}`, { sentenceId: body.sentenceId });
    // An end once accepted is kept for this version: a later save without it (the player's own stop or background save
    // after the last sentence, or a section replayed afterwards) keeps `finished_at` (the repository's rule).
    const saved = await this.places.save(
      doctorId,
      slug,
      { topicVersion: key.version, sectionId: body.sectionId, sentenceId: body.sentenceId, voice: body.voice, at, finishedAt: end ? now : null },
      now,
    );
    return { place: placeWire(saved), furthestBlockId: next.index < 0 ? null : key.blockIds[next.index]! };
  }

  /** The note state's "Resume listening from <section>"; null with no place (the script is read only when there is one). */
  async resume(doctorId: string, slug: string): Promise<ListeningResume | null> {
    const place = await this.places.find(doctorId, slug);
    if (!place) return null;
    const outline = await this.outlines.outline(doctorId, slug);
    return outline ? resumeOf(outline, place) : null;
  }

  /**
   * Proof of reading by listening, asked by Finish topic: the stored place was accepted as the end in the live version;
   * or it is on the last sentence of the live script and the reach clock lets reach get to that sentence's block **now**
   * (a metered doctor listening fast reaches the last sentence before the clock does, and taps Finish seconds later).
   * The second case is gated and charged like a listen-place save at that block (a 402 there is "not yet"), moves reach,
   * and keeps the end.
   */
  async ended(doctorId: string, slug: string, key: AnswerKey, now = new Date()): Promise<boolean> {
    const place = await this.places.find(doctorId, slug);
    if (!place || place.topicVersion !== key.version) return false;
    if (place.finishedAt) return true;
    const outline = await this.outlines.outline(doctorId, slug);
    const last = outline && outline.version === key.version ? lastSaid(outline) : null;
    if (!last || last.id !== place.sentenceId) return false;
    const target = key.blockIds.indexOf(last.block);
    if (target < 0) return false;
    let next;
    try {
      next = await this.reachTo(doctorId, slug, key, last.block, target, now);
    } catch (e) {
      if (e instanceof AppError && e.code === 'METER_LIMIT') return false;
      throw e;
    }
    if (!endAccepted(outline!, place.sentenceId, key.blockIds, next.index)) return false;
    await this.places.end(doctorId, slug, key.version, place.sentenceId, now);
    return true;
  }

  /**
   * Whether `questionId` may be answered aloud: a check the live note's script asks aloud. While the live version's
   * script is not built (the seconds after a republish, or a failed build) any in-note question the grader accepted is
   * taken, so a real spoken answer, synced late from offline, is never refused for good.
   */
  async spokenCheck(doctorId: string, slug: string, version: number, questionId: string): Promise<boolean> {
    const outline = await this.outlines.outline(doctorId, slug);
    if (!outline || outline.version !== version) return true;
    return outline.checks.includes(questionId);
  }

  /**
   * Gates and charges a listen step at `block` (index `target`) like a reading save there (listening's stop rule,
   * `mode: 'listen'`; past the stop, 402 METER_LIMIT and nothing written), then moves reach by the reading reach clock
   * (domain/reach.ts). A doctor who has only listened has no reading place yet: one is opened at the note's first block
   * (the reader's own start, so listening never moves where the reader opens, nor proves reading by itself), so reach
   * has a row to live on and the note counts as opened.
   */
  private async reachTo(doctorId: string, slug: string, key: AnswerKey, block: string, target: number, now: Date): Promise<Reach> {
    const before = await this.positions.find(doctorId, slug);
    const verdict = await this.access.record(
      doctorId,
      { topicSlug: slug, blockIds: key.blockIds, atBlockId: block, furthestBlockId: furthestBlock(key.blockIds, before), mode: 'listen', sectionIds: key.sectionIds },
      now,
    );
    const prev = reachIn(key.blockIds, before?.furthestBlockId ?? null, before?.blockId ?? null, before?.furthestAt ?? null);
    const next = advance(prev, target, now, verdict.metered);
    if (next !== prev && next.at) {
      // Dated the epoch (PR 195 review L5, fixed in P7): any real reading save wins over it, even one made offline
      // before this listen save and synced after it. The shelf dates a listened note by its listen place instead.
      if (!before) await this.positions.save(doctorId, slug, { blockId: key.blockIds[0]!, topicVersion: key.version, at: OPENED_BY_LISTENING }, now);
      await this.positions.reach(doctorId, slug, key.blockIds[next.index]!, next.at);
    }
    return next;
  }

  /** The live script's outline, built for the version the answer key is (`version`): else 404, retry a little later. */
  private async outline(doctorId: string, slug: string, version: number): Promise<ListenOutline> {
    const outline = await this.outlines.outline(doctorId, slug);
    if (!outline || outline.version !== version) throw new AppError('NOT_FOUND', 'Listen is not ready for this note yet.');
    return outline;
  }
}
