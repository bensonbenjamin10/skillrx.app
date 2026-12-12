import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { readingDate, RX_ASKS_PER_DAY, RX_TURNS_MAX, type RxAnswer, type RxAsk, type RxAskBody, type RxAnchor, type RxAskResponse, type RxOpenersBody, type RxOpenersResponse, type RxReportList, type RxReportResponse, type RxTodayResponse } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { DOCTOR_ZONES, type DoctorZones } from '../../../platform/zones';
import { ASK_TIMEOUT_MS, type AskTurn, EmbeddingService, GroundedAskService } from '../../ai';
import { type Grounding, GroundingReadService } from '../../content';
import { RateWindow } from '../domain/rate-window';
import { askPassages, isAnswer, NOTHING_FOUND, readingOf, replyText, toAnswer, toNotInNote, UNGROUNDED, withheld } from '../domain/rx-ask';
import { type DayBudget, type OpenersKey, RX_ASKS, type RxAsks, type StoredAsk } from '../repository/rx-asks';

/** Cost guards per doctor, per replica; the day's 30 is counted in the database. */
const ASKS_PER_MINUTE = 10;
/** Every ask of a day, failed and stopped ones too (they are free): three tries for each answer the day allows. */
const ATTEMPTS_PER_DAY = RX_ASKS_PER_DAY * 3;
const OPENERS_PER_MINUTE = 30;
/** A pending ask older than this will never be answered (its process stopped): the app is told to try again. */
export const PENDING_STALE_MS = ASK_TIMEOUT_MS + 20_000;
const KEEP_DAYS = 90;
/** The passages the opening questions are made from: the selected line and what sits around it. */
const OPENER_PASSAGES = 8;

/**
 * Ask Rx (R1-21, ADR-0014 §6; boards "Ask Rx, richer"). A doctor asks about a line of the note they have open, or of
 * all their notes from Search; Rx answers only from passages this server retrieved for that doctor's textbook and
 * depth. An ask is reserved against the day (30, counted under the doctor's lock) and answered in the background: the
 * app gets "reading" at once and asks again for the answer. Free with the note: the reading meter is never asked.
 */
@Injectable()
export class AskRxService implements OnApplicationShutdown {
  private readonly askWindow = new RateWindow(ASKS_PER_MINUTE, 60_000);
  private readonly openersWindow = new RateWindow(OPENERS_PER_MINUTE, 60_000);
  private readonly running = new Set<Promise<void>>();
  private readonly opening = new Map<string, Promise<string[]>>();

  constructor(
    @Inject(RX_ASKS) private readonly asks: RxAsks,
    @Inject(GroundingReadService) private readonly grounding: GroundingReadService,
    @Inject(GroundedAskService) private readonly rx: GroundedAskService,
    @Inject(EmbeddingService) private readonly embeddings: EmbeddingService,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
    @Inject(DOCTOR_ZONES) private readonly zones: DoctorZones,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async ask(doctorId: string, body: RxAskBody, now = new Date()): Promise<RxAskResponse> {
    const prior = await this.asks.byId(body.askId);
    if (prior) return { ask: await this.view(replayOf(prior, doctorId, body), now) };
    if (!this.askWindow.take(doctorId, now.getTime())) {
      log.warn('RX_RATE_LIMITED', 'too many asks in a minute');
      throw new AppError('RATE_LIMITED', 'That is a lot of questions in a minute. Wait a moment and ask again.');
    }
    const [scope, day] = await Promise.all([this.study.studyOf(doctorId), this.dayOf(doctorId, now)]);
    const budget = budgetAt(now);
    // Refused before anything is read or embedded; the reserve below counts again, under the doctor's lock.
    if ((await this.asks.used(doctorId, day, budget.staleBefore)) >= RX_ASKS_PER_DAY) throw dayUsedUp();
    const turns = body.parentId ? await this.turns(doctorId, body.parentId) : [];
    const at = body.topic ? { topic: body.topic, block: body.anchor?.block ?? null, ...selectionOf(body.anchor) } : null;
    // A follow-up ("and in children?") is searched with the question before it, or it finds nothing of its own.
    const words = turns.length ? `${turns.at(-1)!.question} ${body.question}` : body.question;
    const embedded = await this.embeddings.query('ask.rx', words, now.getTime());
    const vectorOf = (e: typeof embedded) => (e.ok ? { vector: e.vector, model: this.env.GEMINI_EMBED_MODEL } : null);
    // From Search, the joined words can be near no passage at all: then Rx reads what the question before it found.
    const before = !at && turns.length ? turns.at(-1)!.question : null;
    const orElse = before === null ? null : { question: before, vector: vectorOf(await this.embeddings.query('ask.rx', before, now.getTime())) };
    const read = await this.grounding.gather(scope, at, words, vectorOf(embedded), orElse);
    if (!read) throw new AppError('NOT_FOUND', 'That part of the note is not open for reading. Open the note and ask again.');
    const reserved = await this.asks.reserve(
      {
        id: body.askId,
        doctorId,
        day,
        question: body.question,
        topicSlug: read.topic?.slug ?? null,
        topicTitle: read.topic?.title ?? null,
        topicVersion: read.topic?.version ?? null,
        anchorBlock: body.anchor?.block ?? null,
        anchorPart: body.anchor?.part ?? null,
        anchorCell: body.anchor?.cell ?? null,
        anchorFrom: body.anchor?.range?.[0] ?? null,
        anchorTo: body.anchor?.range?.[1] ?? null,
        parentId: body.parentId ?? null,
        reading: readingOf(read.passages),
        checkQuestionId: read.check?.questionId ?? null,
        checkBlock: read.check?.block ?? null,
      },
      now,
      budget,
    );
    if (reserved.kind === 'limited') throw dayUsedUp();
    // The same id sent twice at once: the second is the first's replay, and starts no second answer.
    if (reserved.kind === 'existing') return { ask: await this.view(replayOf(reserved.ask, doctorId, body), now) };
    // Asked of all notes and the search could not run (or ran on keywords alone and found nothing): not "nothing found".
    const searchFailed = read.passages.length === 0 && (read.searchFailed || !embedded.ok);
    this.start(reserved.ask, read, turns, searchFailed);
    return { ask: await this.view(reserved.ask, now) };
  }

  async get(doctorId: string, id: string, now = new Date()): Promise<RxAskResponse> {
    const ask = await this.asks.byId(id);
    if (!ask || ask.doctorId !== doctorId) throw new AppError('NOT_FOUND', 'That question to Rx was not found.');
    return { ask: await this.view(ask, now) };
  }

  /** Stop (the boards' text button): a pending ask ends uncounted; the answer being written is discarded when it arrives. */
  async cancel(doctorId: string, id: string, now = new Date()): Promise<RxAskResponse> {
    const ask = await this.asks.cancel(id, doctorId, now);
    if (!ask) throw new AppError('NOT_FOUND', 'That question to Rx was not found.');
    return { ask: await this.view(ask, now) };
  }

  async today(doctorId: string, now = new Date()): Promise<RxTodayResponse> {
    return { left: await this.left(doctorId, now), perDay: RX_ASKS_PER_DAY };
  }

  /** The sheet's opening rows for a selected line. Costs a model call only the first time a line is opened at a depth; free of the day's count. */
  async openers(doctorId: string, body: RxOpenersBody, now = new Date()): Promise<RxOpenersResponse> {
    if (!this.openersWindow.take(doctorId, now.getTime())) throw new AppError('RATE_LIMITED', 'Wait a moment and try again.');
    const scope = await this.study.studyOf(doctorId);
    // The questions are about the block or part as a whole (they are shared): selected words within it are not used.
    const read = await this.grounding.gather(scope, { topic: body.topic, block: body.anchor.block, part: body.anchor.part ?? null, cell: null, range: null }, '', null);
    if (!read?.topic) throw new AppError('NOT_FOUND', 'That part of the note is not open for reading.');
    const key: OpenersKey = { topicSlug: read.topic.slug, topicVersion: read.topic.version, blockId: body.anchor.block, part: body.anchor.part ?? '', segment: scope.segment ?? '' };
    const suggestions = (await this.asks.openers(key)) ?? (await this.makeOpeners(key, read));
    return { suggestions, check: read.check, left: await this.left(doctorId, now) };
  }

  async report(doctorId: string, id: string, reason: string | null, now = new Date()): Promise<RxReportResponse> {
    const at = await this.asks.report(id, doctorId, reason, now);
    if (!at) throw new AppError('NOT_FOUND', 'That answer was not found.');
    log.info('RX_ANSWER_REPORTED', 'a doctor reported an answer of Rx', { askId: id });
    return { askId: id, reportedAt: at.toISOString() };
  }

  /** Reported answers for reviewers, newest first. No doctor is named. */
  async reports(limit: number): Promise<RxReportList> {
    const rows = await this.asks.reported(limit);
    return {
      reports: rows.map((a) => ({
        askId: a.id,
        reportedAt: a.reportedAt!.toISOString(),
        reason: a.reportReason,
        topic: a.topicSlug,
        version: a.topicVersion,
        block: a.anchorBlock,
        part: a.anchorPart,
        question: a.question,
        state: a.state,
        answer: a.reply ? replyText(a.reply) : null,
      })),
    };
  }

  /** Waits for the answers being written (tests, and a shutdown that lets them finish). */
  async idle(): Promise<void> {
    await Promise.all([...this.running]);
  }

  async onApplicationShutdown(): Promise<void> {
    await this.idle();
  }

  private start(ask: StoredAsk, read: Grounding, turns: AskTurn[], searchFailed: boolean): void {
    const run: Promise<void> = this.answer(ask, read, turns, searchFailed)
      .catch(async (e: unknown) => {
        log.error('RX_ASK_FAILED', 'an ask to Rx failed', { askId: ask.id, error: e instanceof Error ? e.name : 'unknown' });
        await this.asks.finish(ask.id, { state: 'failed', reply: null, failure: 'INTERNAL' }, new Date()).catch(() => false);
      })
      .finally(() => this.running.delete(run));
    this.running.add(run);
  }

  private async answer(ask: StoredAsk, read: Grounding, turns: AskTurn[], searchFailed: boolean): Promise<void> {
    const started = performance.now();
    const end = await this.reply(ask, read, turns, searchFailed);
    const kept = await this.asks.finish(ask.id, end, new Date());
    log.info('RX_ASKED', 'Rx answered an ask', { askId: ask.id, state: end.state, failure: end.failure, kept, passages: read.passages.length, turns: turns.length, latencyMs: Math.round(performance.now() - started) });
  }

  private async reply(ask: StoredAsk, read: Grounding, turns: AskTurn[], searchFailed: boolean): Promise<Parameters<RxAsks['finish']>[1]> {
    if (searchFailed) return { state: 'failed', reply: null, failure: 'RX_SEARCH_UNAVAILABLE' };
    if (read.passages.length === 0) return { state: 'notInNote', reply: NOTHING_FOUND, failure: null };
    const result = await this.rx.ask(ask.question, turns, askPassages(read.passages), read.selectedLine);
    switch (result.kind) {
      case 'failed':
        return { state: 'failed', reply: null, failure: result.code };
      case 'ungrounded':
        return { state: 'notInNote', reply: UNGROUNDED, failure: `RX_UNGROUNDED_${result.why === 'number' ? 'NUMBER' : 'CITATION'}` };
      case 'notInNote':
        return { state: 'notInNote', reply: toNotInNote(result, read.passages), failure: null };
      case 'answer':
        return { state: 'answer', reply: toAnswer(result, read.passages, read.place), failure: null };
    }
  }

  /**
   * What was asked and said before this follow-up, oldest first: the doctor's own answered asks only. A turn that
   * failed, was stopped or is still being answered is passed over (the app may name it as the parent all the same).
   */
  private async turns(doctorId: string, parentId: string): Promise<AskTurn[]> {
    const out: AskTurn[] = [];
    let id: string | null = parentId;
    for (let hops = 0; id && out.length < RX_TURNS_MAX - 1 && hops < RX_TURNS_MAX * 3; hops++) {
      const a = await this.asks.byId(id);
      if (!a || a.doctorId !== doctorId) {
        if (hops === 0) throw new AppError('NOT_FOUND', 'The answer this follows was not found. Ask it as a new question.');
        break;
      }
      if (a.reply) out.unshift({ question: a.question, answer: replyText(a.reply) });
      id = a.parentId;
    }
    return out;
  }

  private makeOpeners(k: OpenersKey, read: Grounding): Promise<string[]> {
    const key = [k.topicSlug, k.topicVersion, k.blockId, k.part, k.segment].join('|');
    const running = this.opening.get(key);
    if (running) return running;
    const made = (async () => {
      const questions = await this.rx.openers(askPassages(read.passages.filter((p) => p.open).slice(0, OPENER_PASSAGES)), read.selectedLine);
      // Nothing kept (Rx slow or down) is not remembered: the next doctor to open this line asks again.
      if (questions.length) await this.asks.saveOpeners(k, questions);
      return questions;
    })().finally(() => this.opening.delete(key));
    this.opening.set(key, made);
    return made;
  }

  private async view(ask: StoredAsk, now: Date): Promise<RxAsk> {
    const budget = budgetAt(now);
    let state: RxAsk['state'] = ask.state === 'pending' ? 'reading' : ask.state === 'failed' ? 'unavailable' : ask.state;
    if (ask.state === 'pending' && ask.createdAt <= budget.staleBefore) {
      // Left pending by a process that stopped: it stops counting, and the app offers "Try again".
      await this.asks.finish(ask.id, { state: 'failed', reply: null, failure: 'RX_ABANDONED' }, now);
      log.warn('RX_ASK_ABANDONED', 'an ask was left pending past its time', { askId: ask.id });
      state = 'unavailable';
    }
    let answer: RxAnswer | null = ask.state === 'answer' && ask.reply && isAnswer(ask.reply) ? ask.reply : null;
    let notInNote = ask.state === 'notInNote' && ask.reply && !isAnswer(ask.reply) ? ask.reply : null;
    let check = ask.checkQuestionId ? { questionId: ask.checkQuestionId, block: ask.checkBlock } : null;
    let noteChanged = false;
    if ((answer || notInNote) && ask.topicSlug) {
      const live = await this.grounding.liveVersion(ask.topicSlug);
      if (live === null) {
        // The note was withdrawn: what Rx said from it is no longer shown (it may have been withdrawn for an error).
        [state, answer, notInNote, check, noteChanged] = ['unavailable', null, null, null, true];
      } else if (live !== ask.topicVersion) {
        noteChanged = true;
        answer = answer && withheld(answer);
        check = null;
      }
    }
    return {
      askId: ask.id,
      state,
      question: ask.question,
      topic: ask.topicSlug ? { slug: ask.topicSlug, title: ask.topicTitle ?? ask.topicSlug } : null,
      version: ask.topicVersion,
      reading: ask.reading,
      answer,
      notInNote,
      check,
      noteChanged,
      left: await this.left(ask.doctorId, now),
      reported: ask.reportedAt !== null,
    };
  }

  private async left(doctorId: string, now: Date): Promise<number> {
    return Math.max(0, RX_ASKS_PER_DAY - (await this.asks.used(doctorId, await this.dayOf(doctorId, now), budgetAt(now).staleBefore)));
  }

  private async dayOf(doctorId: string, now: Date): Promise<string> {
    return readingDate(now, await this.zones.zoneOf(doctorId));
  }
}

const budgetAt = (now: Date): DayBudget => ({ max: RX_ASKS_PER_DAY, attemptsMax: ATTEMPTS_PER_DAY, staleBefore: new Date(now.getTime() - PENDING_STALE_MS), purgeBefore: new Date(now.getTime() - KEEP_DAYS * 86_400_000) });

const dayUsedUp = () => new AppError('RX_DAILY_LIMIT', `That's your ${RX_ASKS_PER_DAY} Rx answers for today. More tomorrow.`);

/** An id asked before is a replay only for the same doctor asking the same thing; anything else is a clash of ids. */
function replayOf(prior: StoredAsk, doctorId: string, body: RxAskBody): StoredAsk {
  const same =
    prior.doctorId === doctorId &&
    prior.question === body.question &&
    (prior.topicSlug ?? null) === (body.topic ?? null) &&
    prior.anchorBlock === (body.anchor?.block ?? null) &&
    prior.anchorPart === (body.anchor?.part ?? null) &&
    prior.anchorCell === (body.anchor?.cell ?? null) &&
    prior.anchorFrom === (body.anchor?.range?.[0] ?? null) &&
    prior.anchorTo === (body.anchor?.range?.[1] ?? null) &&
    prior.parentId === (body.parentId ?? null);
  if (!same) throw new AppError('CONFLICT', 'That question was already asked differently. Ask it again.');
  return prior;
}

const selectionOf = (a: RxAnchor | undefined) => ({ part: a?.part ?? null, cell: a?.cell ?? null, range: a?.range ?? null });
