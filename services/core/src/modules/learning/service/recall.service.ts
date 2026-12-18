import { Inject, Injectable } from '@nestjs/common';
import { CARD_REPORT_REASONS, CARD_REPORTS_PER_DAY, type CardCountResponse, type CardReportList, type CardReportResponse, type CardSuspendResponse, type PostRecallAnswerBody, type RecallAnswerResponse, type RecallCard, type RecallChannel, type RecallToday } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { DOCTOR_ZONES, type DoctorZones } from '../../../platform/zones';
import { CardMaterialService } from '../../content';
import { type CardMaterial, cardView, ORIGINS, shownFaces } from '../domain/cards';
import type { StoredCard, StoredRecallAnswer } from '../domain/model';
import { composeSession, DEFAULT_CARDS_PER_DAY, gotItInDays, pendingTurns, ratedCounts, readingDate, recallMinutes, schedule } from '../domain/recall';
import { CARD_REPORTS, type CardReports } from '../repository/card-reports';
import { CARDS, type Cards } from '../repository/cards';
import { CardNotesService, type NoteReader } from './card-notes.service';

/** Question cards read per card wanted, so a card a corrected key retires can be passed over. */
const LOOK_AHEAD = 2;

/** A rating from any channel: the app's route always sends `app`; the WhatsApp adapter will send `whatsapp`. */
export type RecallAnswerInput = Omit<PostRecallAnswerBody, 'channel'> & { channel: RecallChannel };

/** The notes behind one doctor's cards for one request, as her reader shows them (CardNotesService). */
type Materials = NoteReader;

/**
 * Daily recall (canon 07 part 7, R1-07): one session per doctor and reading day, built on the first ask and stable
 * for the day, so any channel (the app today, WhatsApp later) delivers the same cards and answers carry their channel.
 * Recall is free: nothing here asks the meter. Only askable cards of live topics count anywhere (picked, shown, the
 * session's numbers, `remaining`, Today's step, `dueToday`): a card of a withdrawn topic, a suspended card and a
 * retired card are held back, and rating one is CARD_HELD_BACK. A live topic's card shows the live text while its
 * source and answer key match (`cardView`), else the faces pinned when it was made. The note is read as her reader
 * shows it at her depth (CardNotesService, R1-103).
 */
@Injectable()
export class RecallService {
  constructor(
    @Inject(CARDS) private readonly cards: Cards,
    @Inject(CardMaterialService) private readonly material: CardMaterialService,
    @Inject(DOCTOR_ZONES) private readonly zones: DoctorZones,
    @Inject(ENV) private readonly env: Env,
    @Inject(CARD_REPORTS) private readonly reports: CardReports,
    @Inject(CardNotesService) private readonly notes: CardNotesService,
  ) {}

  private get perDay(): number {
    return this.env.RECALL_CARDS_PER_DAY ?? DEFAULT_CARDS_PER_DAY;
  }

  async today(doctorId: string, now = new Date()): Promise<RecallToday> {
    const date = await this.dateOf(doctorId, now);
    const materials = this.notes.reader(doctorId);
    let session = await this.cards.session(doctorId, date);
    if (!session) {
      const picked = await this.pick(doctorId, date, materials, now);
      if (!picked.length) return { sessionId: null, date, cards: [], total: 0, answered: 0, rated: [], minutes: 0 };
      session = await this.cards.openSession(doctorId, date, picked.map((c) => c.id));
    }
    // Every rating of the session, so a screen opened mid-session counts the whole session on its done screen; a card
    // the doctor set aside leaves the session and its numbers (its ratings come back if it is taken back).
    const all = await this.cards.ratings(session.id);
    const shown = await this.shown(doctorId, pendingTurns(session.queue, ratedCounts(all)), materials, now);
    const aside = new Set((await this.cards.byIds(doctorId, [...new Set(all.map((a) => a.cardId))])).filter((c) => c.suspendedAt).map((c) => c.id));
    const rated = all.filter((a) => !aside.has(a.cardId));
    const answered = rated.length;
    return { sessionId: session.id, date, cards: shown, total: answered + shown.length, answered, rated, minutes: recallMinutes(shown.length) };
  }

  async answer(doctorId: string, body: RecallAnswerInput, now = new Date()): Promise<RecallAnswerResponse> {
    const prior = await this.cards.answerById(body.answerId);
    if (prior) return this.replay(doctorId, body, prior);
    const today = await this.dateOf(doctorId, now);
    const materials = this.notes.reader(doctorId);
    const [card] = await this.cards.byIds(doctorId, [body.cardId]);
    // Another doctor's session or card looks the same as none.
    if (!card) throw new AppError('NOT_FOUND', 'That card was not found.');
    if (!(await this.askable(card, materials, now))) throw new AppError('CARD_HELD_BACK', 'That card is held back: its topic is not live, it is suspended, or it was retired.');
    const r = await this.cards.rate({ ...body, doctorId, today, now }, (c, session, timesQueued) => schedule(c.step, body.rating, today, timesQueued, session.localDate === today));
    if (r.kind === 'noSession') throw new AppError('NOT_FOUND', 'That recall session was not found.');
    if (r.kind === 'noCard') throw new AppError('NOT_FOUND', 'That card was not found.');
    if (r.kind === 'heldBack') throw new AppError('CARD_HELD_BACK', 'That card is held back: it is suspended or was retired.');
    if (r.kind === 'notWaiting') throw new AppError('CONFLICT', 'That card is not waiting in this recall session.');
    if (r.kind === 'replay') return this.replay(doctorId, body, r.answer);
    const remaining = (await this.shown(doctorId, r.pending, materials, null)).length;
    if (r.kind === 'stale') {
      // A late rating of an earlier day's session for a card rated today or waiting today: nothing is recorded.
      log.info('RECALL_LATE_RATING_IGNORED', 'a late rating of an earlier session was not recorded');
      const answer = { cardId: card.id, rating: body.rating, channel: body.channel, answeredAt: now.toISOString() };
      return { answer, dueOn: r.card.dueOn, again: false, remaining, recorded: false };
    }
    return { answer: this.answerWire(r.answer), dueOn: r.answer.dueOn, again: r.answer.again, remaining, recorded: true };
  }

  async count(doctorId: string, now = new Date()): Promise<CardCountResponse> {
    const date = await this.dateOf(doctorId, now);
    const c = await this.cards.count(doctorId, date, await this.liveSlugs(doctorId));
    return { total: c.total, dueToday: c.due };
  }

  /** The doctor sets a card aside (`suspended` true) or takes it back; only their own card. */
  async suspend(doctorId: string, cardId: string, suspended: boolean, now = new Date()): Promise<CardSuspendResponse> {
    const c = await this.cards.suspend(doctorId, cardId, suspended, now);
    if (!c) throw new AppError('NOT_FOUND', 'That card was not found.');
    log.info(suspended ? 'RECALL_CARD_SUSPENDED' : 'RECALL_CARD_UNSUSPENDED', 'a doctor changed a card');
    return { id: c.id, suspended: c.suspendedAt !== null, dueOn: c.dueOn };
  }

  /**
   * The doctor reports their card (something in it looks wrong): recorded once per card and LIVE version, with what was
   * shown (the live note's faces or the pinned ones) and its source, and logged `RECALL_CARD_REPORTED` with the topic and
   * source for review. A new report past {@link CARD_REPORTS_PER_DAY} in 24 hours is RATE_LIMITED (checked under a
   * per-doctor lock); a repeat of a report already made against this live version is never limited. After a republish
   * the doctor can report the card again. Reporting changes nothing about the card or the session.
   */
  async report(doctorId: string, cardId: string, reason: string | null, now = new Date()): Promise<CardReportResponse> {
    const [card] = await this.cards.byIds(doctorId, [cardId]);
    if (!card) throw new AppError('NOT_FOUND', 'That card was not found.');
    const m = await this.notes.reader(doctorId)(card.topicSlug);
    const as = { topicVersion: m?.version ?? card.topicVersion, shown: shownFaces(m, card) };
    const r = await this.reports.report(card, as, reason, now, { since: new Date(now.getTime() - 24 * 3600_000), max: CARD_REPORTS_PER_DAY });
    if (r.kind === 'limited') {
      log.warn('RECALL_CARD_REPORT_RATE_LIMITED', 'too many card reports in a day');
      throw new AppError('RATE_LIMITED', 'That is a lot of reports in one day. Try again tomorrow.');
    }
    if (r.kind === 'created') log.info('RECALL_CARD_REPORTED', 'a doctor reported a card', { topicSlug: card.topicSlug, topicVersion: as.topicVersion, sourceKind: card.sourceKind, sourceId: card.sourceId, shown: as.shown });
    return this.reportWire(r.report, r.kind === 'created');
  }

  /** Card reports for reviewers, grouped by what was reported (admin only; never a doctor's id or phone). */
  async reportGroups(limit = 50): Promise<CardReportList> {
    return { groups: await this.reports.groups(limit, CARD_REPORT_REASONS) };
  }

  private reportWire(r: { id: string; cardId: string; createdAt: Date }, created: boolean): CardReportResponse {
    return { id: r.id, cardId: r.cardId, reportedAt: r.createdAt.toISOString(), created };
  }

  /**
   * Today's recall step for the planner (path's Today), read only: the askable cards still to rate in today's session,
   * or, before it is opened, the cards that would be in it, and the ratings already given in today's session (so Today
   * can show recall done). Null when there is nothing to recall and nothing was rated today.
   */
  async forToday(doctorId: string, now = new Date()): Promise<{ cards: number; minutes: number; answered: number } | null> {
    const date = await this.dateOf(doctorId, now);
    const session = await this.cards.session(doctorId, date);
    const materials = this.notes.reader(doctorId);
    const rated = session ? await this.cards.rated(session.id) : new Map<string, number>();
    const n = session
      ? (await this.shown(doctorId, pendingTurns(session.queue, rated), materials, null)).length
      : (await this.pick(doctorId, date, materials, null)).length;
    // As `today`: the ratings of a card the doctor set aside leave the session's numbers.
    const aside = new Set((await this.cards.byIds(doctorId, [...rated.keys()])).filter((c) => c.suspendedAt).map((c) => c.id));
    const answered = [...rated].reduce((s, [id, k]) => (aside.has(id) ? s : s + k), 0);
    return n || answered ? { cards: n, minutes: recallMinutes(n), answered } : null;
  }

  /**
   * The cards for a new session: askable, of live topics (filtered in SQL), due by `date`; question cards first with a
   * share kept for the note's cards (`composeSession`). `retireAt` set: a card a corrected key retires is retired.
   */
  private async pick(doctorId: string, date: string, materials: Materials, retireAt: Date | null): Promise<StoredCard[]> {
    const slugs = await this.liveSlugs(doctorId);
    if (!slugs.length) return [];
    const q = { doctorId, date, slugs };
    const [misses, notes] = await Promise.all([this.cards.due({ ...q, notes: false, limit: this.perDay * LOOK_AHEAD }), this.cards.due({ ...q, notes: true, limit: this.perDay })]);
    const kept: StoredCard[] = [];
    for (const c of misses) if (await this.askable(c, materials, retireAt)) kept.push(c);
    return composeSession(kept, notes, this.perDay);
  }

  /** The session turns `ids` that can be shown, as cards on the wire, in order. */
  private async shown(doctorId: string, ids: readonly string[], materials: Materials, retireAt: Date | null): Promise<RecallCard[]> {
    const byId = new Map((await this.cards.byIds(doctorId, [...new Set(ids)])).map((c) => [c.id, c] as const));
    const out: RecallCard[] = [];
    for (const id of ids) {
      const c = byId.get(id);
      const m = c && (await this.askable(c, materials, retireAt));
      if (c && m) out.push(this.wire(c, m));
    }
    return out;
  }

  /** The live material when the card can be asked (not suspended or retired, topic live, not retired by a key change). */
  private async askable(c: StoredCard, materials: Materials, retireAt: Date | null): Promise<CardMaterial | null> {
    if (c.suspendedAt || c.retiredAt) return null;
    const m = await materials(c.topicSlug);
    if (!m) return null;
    if (cardView(m, c).kind !== 'retire') return m;
    if (retireAt) {
      await this.cards.retire(c.id, retireAt);
      log.info('RECALL_CARD_RETIRED', 'a corrected answer key made the doctor’s pick right; the card is retired');
    }
    return null;
  }

  /** A replayed answer id gets its first record back, if it is this doctor's same rating; any other use is CONFLICT. */
  private async replay(doctorId: string, body: RecallAnswerInput, a: StoredRecallAnswer): Promise<RecallAnswerResponse> {
    if (a.doctorId !== doctorId || a.sessionId !== body.sessionId || a.cardId !== body.cardId || a.rating !== body.rating) {
      log.warn('RECALL_ANSWER_ID_REUSED', 'a recall answer id came back with a different rating');
      throw new AppError('CONFLICT', 'That answer id was already used for another rating.');
    }
    const session = await this.cards.sessionById(doctorId, a.sessionId);
    const remaining = session ? (await this.shown(doctorId, pendingTurns(session.queue, await this.cards.rated(session.id)), this.notes.reader(doctorId), null)).length : 0;
    return { answer: this.answerWire(a), dueOn: a.dueOn, again: a.again, remaining, recorded: true };
  }

  private answerWire(a: StoredRecallAnswer): RecallAnswerResponse['answer'] {
    return { cardId: a.cardId, rating: a.rating, channel: a.channel, answeredAt: a.answeredAt.toISOString() };
  }

  private wire(c: StoredCard, m: CardMaterial): RecallCard {
    const v = cardView(m, c);
    const face = v.kind === 'show' ? v.face : { front: c.front, back: c.back, blockType: null, youPicked: null };
    // A concept card goes on the wire as a card of its home note plus `concept`: an older build knows no new kind (R1-20b).
    const source = c.sourceKind === 'concept' ? { source: { kind: 'card' as const, id: c.sourceId }, concept: c.sourceId } : { source: { kind: c.sourceKind, id: c.sourceId } };
    return { id: c.id, topicSlug: c.topicSlug, topicTitle: m.title, origin: ORIGINS[c.priority]!, ...source, ...face, gotItInDays: gotItInDays(c.step) };
  }

  private async liveSlugs(doctorId: string): Promise<string[]> {
    return this.material.liveSlugs(await this.cards.slugs(doctorId));
  }

  private async dateOf(doctorId: string, now: Date): Promise<string> {
    return readingDate(now, await this.zones.zoneOf(doctorId));
  }
}
