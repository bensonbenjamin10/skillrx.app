import { Inject, Injectable } from '@nestjs/common';
import type { ListeningResume, ListenPlace, ListenPlaceResponse, PutListenPlaceBody } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { READING_GATE, type ReadingGate } from '../../../platform/reading';
import { ListenOutlineService } from '../../content';
import { onServerClock } from '../domain/grading';
import { endAccepted, type ListenOutline, resumeOf, sentenceAt, type StoredListenPlace } from '../domain/listen-place';
import type { AnswerKey } from '../domain/model';
import { advance, furthestBlock, reachIn } from '../domain/reach';
import { LISTEN_PLACES, type ListenPlaces } from '../repository/listen-places';
import { POSITIONS, type Positions } from '../repository/positions';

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
    const outline = await this.outline(doctorId, slug);
    const said = sentenceAt(outline, body.sectionId, body.sentenceId);
    if (!said) throw new AppError('VALIDATION_FAILED', 'That is not a sentence of this note’s Listen script.', [{ path: 'sentenceId', message: 'not in that section of the live script' }]);
    const target = key.blockIds.indexOf(said.block);
    if (target < 0) throw new AppError('VALIDATION_FAILED', 'That is not a sentence of this note.', [{ path: 'sentenceId', message: 'its block is not in the live version' }]);
    // Charged and gated like a reading save at the block being said; past the stop, 402 METER_LIMIT and nothing written.
    const before = await this.positions.find(doctorId, slug);
    const verdict = await this.access.record(
      doctorId,
      { topicSlug: slug, blockIds: key.blockIds, atBlockId: said.block, furthestBlockId: furthestBlock(key.blockIds, before), mode: 'listen', sectionIds: key.sectionIds },
      now,
    );
    const at = onServerClock(new Date(body.at), new Date(body.sentAt), now);
    // Reach: the same clock as reading (domain/reach.ts). A doctor who has only listened has no reading place yet: the
    // first listen save opens one at the note's first block (the reader's own start, so listening never moves where the
    // reader opens, nor proves reading by itself), so reach has a row to live on and the note counts as opened.
    const prev = reachIn(key.blockIds, before?.furthestBlockId ?? null, before?.blockId ?? null, before?.furthestAt ?? null);
    const next = advance(prev, target, now, verdict.metered);
    if (next !== prev && next.at) {
      if (!before) await this.positions.save(doctorId, slug, { blockId: key.blockIds[0]!, topicVersion: key.version, at }, now);
      await this.positions.reach(doctorId, slug, key.blockIds[next.index]!, next.at);
    }
    const end = body.finished === true && endAccepted(outline, body.sentenceId, key.blockIds, next.index);
    if (body.finished && !end) log.info('LEARNING_LISTEN_END_NOT_ACCEPTED', `topic ${slug}`, { sentenceId: body.sentenceId });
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
    if (!place || place.finishedAt) return null;
    const outline = await this.outlines.outline(doctorId, slug);
    return outline ? resumeOf(outline, place) : null;
  }

  /** Proof of reading by listening: the stored place was accepted as the end, in the live version. */
  async finishedIn(doctorId: string, slug: string, version: number): Promise<boolean> {
    const place = await this.places.find(doctorId, slug);
    return !!place?.finishedAt && place.topicVersion === version;
  }

  /** Whether `questionId` is asked aloud as a check in the live note's script (a spoken answer must be to one). */
  async spokenCheck(doctorId: string, slug: string, questionId: string): Promise<boolean> {
    const outline = await this.outlines.outline(doctorId, slug);
    return !!outline?.checks.includes(questionId);
  }

  private async outline(doctorId: string, slug: string): Promise<ListenOutline> {
    const outline = await this.outlines.outline(doctorId, slug);
    if (!outline) throw new AppError('NOT_FOUND', 'Listen is not ready for this note yet.');
    return outline;
  }
}
