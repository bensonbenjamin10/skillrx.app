import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { RECALL_CHECKS_PER_DAY, RxVerdict, type RecallAngleResponse, type RecallCheckBody, type RecallCheckResponse, type RecallSessionRxResponse } from '@skillrx/contracts';
import { z } from 'zod';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { AiService } from '../../ai';
import { type CardFace, type CardMaterial, cardView, shownFaces } from '../domain/cards';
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
import { CardNotesService } from './card-notes.service';

/** If Rx is slow or down, the answer just shows. The app gives up at 7.5 s; the server 2 s sooner, for the reads before the model call and the round trip (device test 12 Dec: a cold first check took 3.5 s). */
export const CHECK_TIMEOUT_MS = 5500;
/** An angle is asked ahead of time (while the card waits at the end of the queue), so it may take longer. */
const ANGLE_TIMEOUT_MS = 8000;
/** The done screen waits on its line like a check does: slow is no line. */
const LINE_TIMEOUT_MS = 3000;
const REREAD_MAX = 3;
/** After Rx failed on an angle or a done line, the same ask is not sent again for a minute (reloads, retries). */
const FAILED_FOR_MS = 60_000;
const FAILED_MAX = 5000;

const CheckSchema: z.ZodType<CheckReply> = z.object({
  verdict: RxVerdict,
  line: z.string().trim().min(1).describe('one short sentence to the doctor, at most 15 words'),
  whySlips: z.string().nullable().describe('one sentence on the doctor\'s repeated pattern, or null'),
});
const AngleSchema = z.object({ stem: z.string().trim().min(1).describe('the rewritten question, at most 60 words') });
const LineSchema = z.object({ line: z.string().trim().min(1).describe('one sentence, at most 20 words') });

interface Askable {
  card: StoredCard;
  m: CardMaterial;
  face: CardFace;
  /** The card shows its pinned faces (its key changed or its source left the note): the live block no longer matches it. */
  pinned: boolean;
}

/**
 * Rx in recall (board "Recall, revision 2", R1-26): checks a typed answer, gives a returning card a new angle, and
 * reads the day's slips. Rx only suggests: the rating the doctor taps is recorded by RecallService, untouched here.
 * Free like recall (the meter is never asked). Every model failure degrades to "no Rx" (null), never an error page.
 */
@Injectable()
export class RecallRxService {
  /** Asks Rx failed on lately (angle or done line), with when they may be asked again. One per process; bounded. */
  private readonly failed = new Map<string, number>();

  constructor(
    @Inject(CARDS) private readonly cards: Cards,
    @Inject(RECALL_RX) private readonly rx: RecallRx,
    @Inject(CardNotesService) private readonly notes: CardNotesService,
    @Inject(AiService) private readonly ai: AiService,
  ) {}

  async check(doctorId: string, cardId: string, b: RecallCheckBody, now = new Date()): Promise<RecallCheckResponse> {
    const prior = await this.rx.checkById(b.checkId);
    if (prior) return this.replay(doctorId, cardId, b, prior);
    const { card, m, face, pinned } = await this.askable(doctorId, cardId);
    await this.inSession(doctorId, b.sessionId, card.id);
    if ((await this.rx.checksSince(doctorId, new Date(now.getTime() - 24 * 3600_000))) >= RECALL_CHECKS_PER_DAY) {
      log.warn('RECALL_CHECK_RATE_LIMITED', 'too many recall checks in a day');
      throw new AppError('RATE_LIMITED', 'That is a lot of checks for one day. Show the answers instead, or try tomorrow.');
    }
    // A pinned card is judged against its own key only: the live block teaches a different answer now.
    const source = pinned ? null : sourcePassage(m, card);
    const angle = b.angle && !pinned ? await this.rx.angle(card.id, m.version) : null;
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
    const { card, m, face, pinned } = await this.askable(doctorId, cardId);
    await this.inSession(doctorId, sessionId, card.id);
    if (pinned) return { angle: null };
    const cameBack = (await this.cards.ratings(sessionId)).some((a) => a.cardId === card.id && a.rating === 'forgot');
    if (!angleEligible(card, cameBack)) return { angle: null };
    const kept = await this.rx.angle(card.id, m.version);
    if (kept) return { angle: { stem: kept.stem, page: kept.page } };
    const failKey = `angle:${card.id}:${m.version}`;
    if (this.failedLately(failKey)) return { angle: null };
    const source = sourcePassage(m, card);
    const question = spansText(face.front);
    const answerKey = spansText(face.back);
    const r = await this.ai.structured({
      purpose: 'recall.angle',
      system: ANGLE_SYSTEM,
      prompt: anglePrompt(question, answerKey, source),
      schema: AngleSchema,
      maxOutputTokens: 1024,
      effort: 'low',
      timeoutMs: ANGLE_TIMEOUT_MS,
    });
    const stem = r.ok ? keepAngle(r.value.stem, question, answerKey) : null;
    if (!r.ok || !stem) {
      this.markFailed(failKey);
      if (r.ok) log.warn('RECALL_ANGLE_UNUSABLE', 'rx gave an angle we do not keep');
      return { angle: null };
    }
    const saved = await this.rx.saveAngle({ cardId: card.id, topicVersion: m.version, stem, page: source?.page ?? null, doctorId, model: r.model });
    log.info('RECALL_ANGLE_MADE', 'rx made a new angle for a card');
    return { angle: { stem: saved.stem, page: saved.page } };
  }

  /**
   * The done screen's Rx: the cards the doctor rated Forgot or Hard in the session are its slips (their tap, never Rx's
   * verdict), leaving out cards set aside or retired. The blocks to re-read are their source blocks (ours); the sentence
   * is Rx's, kept per session and set of slips.
   */
  async sessionRx(doctorId: string, sessionId: string): Promise<RecallSessionRxResponse> {
    const session = await this.cards.sessionById(doctorId, sessionId);
    if (!session) throw new AppError('NOT_FOUND', 'That recall session was not found.');
    const slipped = new Set((await this.cards.ratings(sessionId)).filter((a) => a.rating !== 'gotIt').map((a) => a.cardId));
    if (!slipped.size) return { line: null, reread: [] };
    const checks = await this.rx.sessionChecks(doctorId, sessionId);
    const slips: Slip[] = [];
    const ids: string[] = [];
    const reread: RecallSessionRxResponse['reread'] = [];
    const note = this.notes.reader(doctorId);
    for (const card of await this.cards.byIds(doctorId, [...slipped])) {
      if (card.suspendedAt || card.retiredAt) continue;
      const m = await note(card.topicSlug);
      const v = m && cardView(m, card);
      if (!m || !v || v.kind !== 'show') continue;
      ids.push(card.id);
      const lastAnswer = checks.filter((c) => c.cardId === card.id).at(-1)?.answer ?? null;
      slips.push({ question: spansText(v.face.front), answerKey: spansText(v.face.back), answer: lastAnswer });
      const src = shownFaces(m, card) === 'live' ? sourcePassage(m, card) : null;
      if (src && reread.length < REREAD_MAX && !reread.some((x) => x.blockId === src.blockId && x.topicSlug === card.topicSlug))
        reread.push({ topicSlug: card.topicSlug, topicTitle: m.title, blockId: src.blockId, page: src.page });
    }
    if (!slips.length) return { line: null, reread };
    return { line: await this.slipsLine(doctorId, sessionId, ids, slips), reread };
  }

  private async slipsLine(doctorId: string, sessionId: string, ids: string[], slips: Slip[]): Promise<string | null> {
    const key = createHash('sha256').update([...ids].sort().join(',')).digest('hex');
    const kept = await this.rx.sessionNote(sessionId, key);
    if (kept) return kept;
    const failKey = `slips:${sessionId}:${key}`;
    if (this.failedLately(failKey)) return null;
    const r = await this.ai.structured({ purpose: 'recall.slips', system: SLIPS_SYSTEM, prompt: slipsPrompt(slips), schema: LineSchema, maxOutputTokens: 512, effort: 'low', timeoutMs: LINE_TIMEOUT_MS });
    const line = r.ok ? keepSlipsLine(r.value.line) : null;
    if (!line) {
      this.markFailed(failKey);
      return null;
    }
    return this.rx.saveSessionNote(sessionId, key, doctorId, line);
  }

  private failedLately(key: string, now = Date.now()): boolean {
    const until = this.failed.get(key);
    if (until === undefined) return false;
    if (until > now) return true;
    this.failed.delete(key);
    return false;
  }

  private markFailed(key: string, now = Date.now()): void {
    if (this.failed.size >= FAILED_MAX) this.failed.delete(this.failed.keys().next().value!);
    this.failed.set(key, now + FAILED_FOR_MS);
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
    const m = card.suspendedAt || card.retiredAt ? null : await this.notes.reader(doctorId)(card.topicSlug);
    const v = m ? cardView(m, card) : null;
    if (!m || !v || v.kind !== 'show') throw new AppError('CARD_HELD_BACK', 'That card is held back: its topic is not live, it is suspended, or it was retired.');
    return { card, m, face: v.face, pinned: shownFaces(m, card) === 'pinned' };
  }

  private async inSession(doctorId: string, sessionId: string, cardId: string): Promise<void> {
    const session = await this.cards.sessionById(doctorId, sessionId);
    if (!session) throw new AppError('NOT_FOUND', 'That recall session was not found.');
    if (!session.queue.includes(cardId)) throw new AppError('CONFLICT', 'That card is not in this recall session.');
  }

  private async replay(doctorId: string, cardId: string, b: RecallCheckBody, prior: StoredCheck): Promise<RecallCheckResponse> {
    if (prior.doctorId !== doctorId || prior.cardId !== cardId || prior.sessionId !== b.sessionId || prior.answer !== b.answer) {
      log.warn('RECALL_CHECK_ID_REUSED', 'a recall check id came back for another card');
      throw new AppError('CONFLICT', 'That check id was already used.');
    }
    const [card] = await this.cards.byIds(doctorId, [cardId]);
    const m = card ? await this.notes.reader(doctorId)(card.topicSlug) : null;
    return this.wire(prior, card && m && shownFaces(m, card) === 'live' ? (sourcePassage(m, card)?.page ?? null) : null);
  }

  private wire(c: StoredCheck, page: string | null): RecallCheckResponse {
    const check = c.verdict && c.suggested && c.line ? { verdict: c.verdict, line: c.line, suggested: c.suggested, whySlips: c.whySlips, page } : null;
    return { checkId: c.id, check };
  }
}
