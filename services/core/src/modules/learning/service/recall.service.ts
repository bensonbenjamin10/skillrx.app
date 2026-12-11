import { Inject, Injectable } from '@nestjs/common';
import type { CardCountResponse, PostRecallAnswerBody, RecallAnswerResponse, RecallCard, RecallToday } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { DOCTOR_ZONES, type DoctorZones } from '../../../platform/zones';
import { CardMaterialService } from '../../content';
import { type CardMaterial, faceOf, ORIGINS } from '../domain/cards';
import type { StoredCard, StoredRecallAnswer } from '../domain/model';
import { DEFAULT_CARDS_PER_DAY, pendingTurns, readingDate, recallMinutes, schedule } from '../domain/recall';
import { CARDS, type Cards } from '../repository/cards';

/** Look at this many due cards per card wanted, so cards of a withdrawn topic can be passed over. */
const LOOK_AHEAD = 3;

/**
 * Daily recall (canon 07 part 7, R1-07): one session per doctor and reading day, built on the first ask and stable
 * for the day, so any channel (the app today, WhatsApp later) delivers the same cards and answers carry their channel.
 * Recall is free: nothing here asks the meter. A card of a topic that is not live (withdrawn) is held back until a new
 * version is live; a live topic's card shows its source as the live version has it (corrections reach the card), or
 * the faces pinned when it was made if the source left the note.
 */
@Injectable()
export class RecallService {
  constructor(
    @Inject(CARDS) private readonly cards: Cards,
    @Inject(CardMaterialService) private readonly material: CardMaterialService,
    @Inject(DOCTOR_ZONES) private readonly zones: DoctorZones,
    @Inject(ENV) private readonly env: Env,
  ) {}

  private get perDay(): number {
    return this.env.RECALL_CARDS_PER_DAY ?? DEFAULT_CARDS_PER_DAY;
  }

  async today(doctorId: string, now = new Date()): Promise<RecallToday> {
    const date = await this.dateOf(doctorId, now);
    const materials = new Map<string, Promise<CardMaterial | null>>();
    let session = await this.cards.session(doctorId, date);
    if (!session) {
      const picked = await this.pick(doctorId, date, materials);
      if (!picked.length) return { sessionId: null, date, cards: [], total: 0, answered: 0, minutes: 0 };
      session = await this.cards.openSession(doctorId, date, picked.map((c) => c.id));
    }
    const rated = await this.cards.rated(session.id);
    const pending = pendingTurns(session.queue, rated);
    const byId = new Map((await this.cards.byIds(doctorId, pending)).map((c) => [c.id, c] as const));
    const shown: RecallCard[] = [];
    for (const id of pending) {
      const c = byId.get(id);
      const m = c ? await this.materialOf(c.topicSlug, materials) : null;
      if (c && m) shown.push(this.wire(c, m));
    }
    const answered = [...rated.values()].reduce((s, n) => s + n, 0);
    return { sessionId: session.id, date, cards: shown, total: session.queue.length, answered, minutes: recallMinutes(shown.length) };
  }

  async answer(doctorId: string, body: PostRecallAnswerBody, now = new Date()): Promise<RecallAnswerResponse> {
    const prior = await this.cards.answerById(body.answerId);
    if (prior) return this.replay(doctorId, body, prior);
    const today = await this.dateOf(doctorId, now);
    const r = await this.cards.rate({ ...body, doctorId, now }, (card, session, timesQueued) => schedule(card.step, body.rating, today, timesQueued, session.localDate === today));
    // Another doctor's session or card looks the same as none.
    if (r.kind === 'noSession') throw new AppError('NOT_FOUND', 'That recall session was not found.');
    if (r.kind === 'noCard') throw new AppError('NOT_FOUND', 'That card was not found.');
    if (r.kind === 'notWaiting') throw new AppError('CONFLICT', 'That card is not waiting in this recall session.');
    if (r.kind === 'replay') return this.replay(doctorId, body, r.answer);
    return { answer: this.answerWire(r.answer), dueOn: r.answer.dueOn, again: r.answer.again, remaining: r.remaining };
  }

  async count(doctorId: string, now = new Date()): Promise<CardCountResponse> {
    const c = await this.cards.count(doctorId, await this.dateOf(doctorId, now));
    return { total: c.total, dueToday: c.due };
  }

  /**
   * Today's recall step for the planner (path's Today), read only: the cards still to rate in today's session, or, before
   * it is opened, the cards that would be in it. Null when there is nothing to recall.
   */
  async forToday(doctorId: string, now = new Date()): Promise<{ cards: number; minutes: number } | null> {
    const date = await this.dateOf(doctorId, now);
    const session = await this.cards.session(doctorId, date);
    const n = session ? pendingTurns(session.queue, await this.cards.rated(session.id)).length : (await this.pick(doctorId, date, new Map())).length;
    return n ? { cards: n, minutes: recallMinutes(n) } : null;
  }

  /** The cards for a new session: due by `date`, in recall order, of live topics only, at most the day's number. */
  private async pick(doctorId: string, date: string, materials: Map<string, Promise<CardMaterial | null>>): Promise<StoredCard[]> {
    const out: StoredCard[] = [];
    for (const c of await this.cards.due(doctorId, date, this.perDay * LOOK_AHEAD)) {
      if (out.length >= this.perDay) break;
      if (await this.materialOf(c.topicSlug, materials)) out.push(c);
    }
    return out;
  }

  /** A replayed answer id gets its first record back, if it is this doctor's same rating; any other use is CONFLICT. */
  private async replay(doctorId: string, body: PostRecallAnswerBody, a: StoredRecallAnswer): Promise<RecallAnswerResponse> {
    if (a.doctorId !== doctorId || a.sessionId !== body.sessionId || a.cardId !== body.cardId || a.rating !== body.rating) {
      log.warn('RECALL_ANSWER_ID_REUSED', 'a recall answer id came back with a different rating');
      throw new AppError('CONFLICT', 'That answer id was already used for another rating.');
    }
    const session = await this.cards.sessionById(doctorId, a.sessionId);
    const remaining = session ? pendingTurns(session.queue, await this.cards.rated(session.id)).length : 0;
    return { answer: this.answerWire(a), dueOn: a.dueOn, again: a.again, remaining };
  }

  private answerWire(a: StoredRecallAnswer): RecallAnswerResponse['answer'] {
    return { cardId: a.cardId, rating: a.rating, channel: a.channel, answeredAt: a.answeredAt.toISOString() };
  }

  private wire(c: StoredCard, m: CardMaterial): RecallCard {
    const live = faceOf(m, { kind: c.sourceKind, id: c.sourceId }, c.picked, c.sure ?? false);
    const pinnedPick = c.picked ? { option: c.picked, text: [{ text: c.picked }], sure: c.sure ?? false } : null;
    return {
      id: c.id,
      topicSlug: c.topicSlug,
      topicTitle: m.title,
      origin: ORIGINS[c.priority]!,
      source: { kind: c.sourceKind, id: c.sourceId },
      blockType: live?.blockType ?? null,
      front: live?.front ?? c.front,
      back: live?.back ?? c.back,
      youPicked: live ? live.youPicked : pinnedPick,
    };
  }

  private materialOf(slug: string, cache: Map<string, Promise<CardMaterial | null>>): Promise<CardMaterial | null> {
    if (!cache.has(slug)) cache.set(slug, this.material.material(slug));
    return cache.get(slug)!;
  }

  private async dateOf(doctorId: string, now: Date): Promise<string> {
    return readingDate(now, await this.zones.zoneOf(doctorId));
  }
}
