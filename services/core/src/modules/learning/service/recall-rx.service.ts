import { Inject, Injectable } from '@nestjs/common';
import { RECALL_CHECKS_PER_DAY, RxVerdict, type RecallAngleResponse, type RecallCheckBody, type RecallCheckResponse, type RecallSessionRxResponse } from '@skillrx/contracts';
import { z } from 'zod';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { AiService } from '../../ai';
import { CardMaterialService } from '../../content';
import { type CardFace, type CardMaterial, cardView } from '../domain/cards';
import type { StoredCard } from '../domain/model';
import {
  ANGLE_SYSTEM,
  angleEligible,
  anglePrompt,
  CHECK_SYSTEM,
  checkPrompt,
  type CheckReply,
  HISTORY_MAX,
  keepAngle,
  keepCheck,
  keepSlipsLine,
  type Slip,
  SLIPS_SYSTEM,
  slipsPrompt,
  sourcePassage,
  spansText,
} from '../domain/rx';
import { CARDS, type Cards } from '../repository/cards';
import { RECALL_RX, type RecallRx, type StoredCheck } from '../repository/recall-rx';

/** Board rule: if Rx is slow (3 s) or down, the answer just shows. The app gives up at 3 s; the server a little later. */
const CHECK_TIMEOUT_MS = 3500;
/** An angle and the done line are asked ahead of time (a re-queued card, the last card), so they may take longer. */
const SLOW_TIMEOUT_MS = 8000;
const REREAD_MAX = 3;

const CheckSchema: z.ZodType<CheckReply> = z.object({
  verdict: RxVerdict,
  line: z.string().describe('one short sentence to the doctor, at most 15 words'),
  whySlips: z.string().nullable().describe('one sentence on the doctor\'s repeated pattern, or null'),
});
const AngleSchema = z.object({ stem: z.string().describe('the rewritten question, at most 60 words') });
const LineSchema = z.object({ line: z.string().describe('one sentence, at most 20 words') });

interface Askable {
  card: StoredCard;
  m: CardMaterial;
  face: CardFace;
}

/**
 * Rx in recall (board "Recall, revision 2", R1-26): checks a typed answer, gives a returning card a new angle, and
 * reads the day's slips. Rx only suggests: the rating the doctor taps is recorded by RecallService, untouched here.
 * Free like recall (the meter is never asked). Every model failure degrades to "no Rx" (null), never an error page.
 */
@Injectable()
export class RecallRxService {
  constructor(
    @Inject(CARDS) private readonly cards: Cards,
    @Inject(RECALL_RX) private readonly rx: RecallRx,
    @Inject(CardMaterialService) private readonly material: CardMaterialService,
    @Inject(AiService) private readonly ai: AiService,
  ) {}

  async check(doctorId: string, cardId: string, b: RecallCheckBody, now = new Date()): Promise<RecallCheckResponse> {
    const prior = await this.rx.checkById(b.checkId);
    if (prior) return this.replay(doctorId, cardId, b, prior);
    const { card, m, face } = await this.askable(doctorId, cardId);
    await this.inSession(doctorId, b.sessionId, card.id);
    if ((await this.rx.checksSince(doctorId, new Date(now.getTime() - 24 * 3600_000))) >= RECALL_CHECKS_PER_DAY) {
      log.warn('RECALL_CHECK_RATE_LIMITED', 'too many recall checks in a day');
      throw new AppError('RATE_LIMITED', 'That is a lot of checks for one day. Show the answers instead, or try tomorrow.');
    }
    const source = sourcePassage(m, card);
    const angle = b.angle ? await this.rx.angle(card.id, m.version) : null;
    const history = await this.history(doctorId, card);
    const r = await this.ai.structured({
      purpose: 'recall.check',
      system: CHECK_SYSTEM,
      prompt: checkPrompt({ question: angle?.stem ?? spansText(face.front), answerKey: spansText(face.back), source, answer: b.answer, history }),
      schema: CheckSchema,
      maxOutputTokens: 1024,
      effort: 'low',
      timeoutMs: CHECK_TIMEOUT_MS,
    });
    const kept = r.ok ? keepCheck(r.value, history) : null;
    const saved = await this.rx.saveCheck({
      id: b.checkId,
      doctorId,
      cardId: card.id,
      sessionId: b.sessionId,
      answer: b.answer,
      angle: !!angle,
      verdict: kept?.verdict ?? null,
      suggested: kept?.suggested ?? null,
      line: kept?.line ?? null,
      whySlips: kept?.whySlips ?? null,
      failure: r.ok ? null : r.code,
    });
    if (saved.verdict) log.info('RECALL_CHECKED', 'rx checked a recall answer', { verdict: saved.verdict, angle: saved.angle, why: saved.whySlips !== null });
    return this.wire(saved, source?.page ?? null);
  }

  async angle(doctorId: string, cardId: string, sessionId: string): Promise<RecallAngleResponse> {
    const { card, m, face } = await this.askable(doctorId, cardId);
    await this.inSession(doctorId, sessionId, card.id);
    const cameBack = (await this.cards.ratings(sessionId)).some((a) => a.cardId === card.id && a.rating === 'forgot');
    if (!angleEligible(card, cameBack)) return { angle: null };
    const kept = await this.rx.angle(card.id, m.version);
    if (kept) return { angle: { stem: kept.stem, page: kept.page } };
    const source = sourcePassage(m, card);
    const question = spansText(face.front);
    const r = await this.ai.structured({
      purpose: 'recall.angle',
      system: ANGLE_SYSTEM,
      prompt: anglePrompt(question, spansText(face.back), source),
      schema: AngleSchema,
      maxOutputTokens: 1024,
      effort: 'low',
      timeoutMs: SLOW_TIMEOUT_MS,
    });
    const stem = r.ok ? keepAngle(r.value.stem, question) : null;
    if (!r.ok || !stem) return { angle: null };
    const saved = await this.rx.saveAngle({ cardId: card.id, topicVersion: m.version, stem, page: source?.page ?? null, doctorId, model: r.model });
    log.info('RECALL_ANGLE_MADE', 'rx made a new angle for a card');
    return { angle: { stem: saved.stem, page: saved.page } };
  }

  /**
   * The done screen's Rx: the cards rated Forgot or Hard in the session, or checked close / not yet, are its slips. The
   * blocks to re-read are their source blocks (ours); the sentence is Rx's, kept per session and number of slips.
   */
  async sessionRx(doctorId: string, sessionId: string): Promise<RecallSessionRxResponse> {
    const session = await this.cards.sessionById(doctorId, sessionId);
    if (!session) throw new AppError('NOT_FOUND', 'That recall session was not found.');
    const checks = await this.rx.sessionChecks(doctorId, sessionId);
    const slipped = new Set([
      ...(await this.cards.ratings(sessionId)).filter((a) => a.rating !== 'gotIt').map((a) => a.cardId),
      ...checks.filter((c) => c.verdict && c.verdict !== 'right').map((c) => c.cardId),
    ]);
    if (!slipped.size) return { line: null, reread: [] };
    const slips: Slip[] = [];
    const reread: RecallSessionRxResponse['reread'] = [];
    for (const card of await this.cards.byIds(doctorId, [...slipped])) {
      const m = await this.material.material(card.topicSlug);
      const v = m && cardView(m, card);
      if (!m || !v || v.kind !== 'show') continue;
      const lastAnswer = checks.filter((c) => c.cardId === card.id).at(-1)?.answer ?? null;
      slips.push({ question: spansText(v.face.front), answerKey: spansText(v.face.back), answer: lastAnswer });
      const src = sourcePassage(m, card);
      if (src && reread.length < REREAD_MAX && !reread.some((x) => x.blockId === src.blockId && x.topicSlug === card.topicSlug))
        reread.push({ topicSlug: card.topicSlug, topicTitle: m.title, blockId: src.blockId });
    }
    if (!slips.length) return { line: null, reread };
    return { line: await this.slipsLine(doctorId, sessionId, slips), reread };
  }

  private async slipsLine(doctorId: string, sessionId: string, slips: Slip[]): Promise<string | null> {
    const kept = await this.rx.sessionNote(sessionId, slips.length);
    if (kept) return kept;
    const r = await this.ai.structured({ purpose: 'recall.slips', system: SLIPS_SYSTEM, prompt: slipsPrompt(slips), schema: LineSchema, maxOutputTokens: 512, effort: 'low', timeoutMs: SLOW_TIMEOUT_MS });
    const line = r.ok ? keepSlipsLine(r.value.line) : null;
    return line ? this.rx.saveSessionNote(sessionId, slips.length, doctorId, line) : null;
  }

  /** Earlier wrong answers, newest first: past checks Rx found close or not yet, then the pick that made the card. */
  private async history(doctorId: string, card: StoredCard): Promise<string[]> {
    const past = await this.rx.priorMisses(doctorId, card.id, HISTORY_MAX);
    // Priority 0 and 1 are wrong picks (sure and guessed); priority 2 was a right guess, not a miss.
    const pick = card.priority <= 1 && card.pickedText ? spansText(card.pickedText) : null;
    return (pick ? [...past, pick] : past).slice(0, HISTORY_MAX);
  }

  /** The doctor's card that can be asked now, with what it shows (as recall: held back when not askable). */
  private async askable(doctorId: string, cardId: string): Promise<Askable> {
    const [card] = await this.cards.byIds(doctorId, [cardId]);
    if (!card) throw new AppError('NOT_FOUND', 'That card was not found.');
    const m = card.suspendedAt || card.retiredAt ? null : await this.material.material(card.topicSlug);
    const v = m ? cardView(m, card) : null;
    if (!m || !v || v.kind !== 'show') throw new AppError('CARD_HELD_BACK', 'That card is held back: its topic is not live, it is suspended, or it was retired.');
    return { card, m, face: v.face };
  }

  private async inSession(doctorId: string, sessionId: string, cardId: string): Promise<void> {
    const session = await this.cards.sessionById(doctorId, sessionId);
    if (!session) throw new AppError('NOT_FOUND', 'That recall session was not found.');
    if (!session.queue.includes(cardId)) throw new AppError('CONFLICT', 'That card is not in this recall session.');
  }

  private async replay(doctorId: string, cardId: string, b: RecallCheckBody, prior: StoredCheck): Promise<RecallCheckResponse> {
    if (prior.doctorId !== doctorId || prior.cardId !== cardId || prior.sessionId !== b.sessionId) {
      log.warn('RECALL_CHECK_ID_REUSED', 'a recall check id came back for another card');
      throw new AppError('CONFLICT', 'That check id was already used.');
    }
    const [card] = await this.cards.byIds(doctorId, [cardId]);
    const m = card ? await this.material.material(card.topicSlug) : null;
    return this.wire(prior, card && m ? (sourcePassage(m, card)?.page ?? null) : null);
  }

  private wire(c: StoredCheck, page: string | null): RecallCheckResponse {
    const check = c.verdict && c.suggested && c.line ? { verdict: c.verdict, line: c.line, suggested: c.suggested, whySlips: c.whySlips, page } : null;
    return { checkId: c.id, check };
  }
}
