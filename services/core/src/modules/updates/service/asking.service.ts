import { Inject, Injectable } from '@nestjs/common';
import { type AskUpdateBody, type AskUpdateResponse, indiaToday, UPDATE_ASKS_PER_DAY } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { type AskPassage, type AskResult, GroundedAskService } from '../../ai';
import type { LiveVersion } from '../domain/model';
import { passagesOf } from '../domain/view';
import { UPDATE_DOCTORS, type UpdateDoctors } from '../repository/doctors';
import { UpdatesOriginalService } from './original.service';
import { UpdatesQuestionsService } from './questions.service';
import { UpdatesReadingService } from './reading.service';

/** Tries a minute, a doctor, a replica: an ask Rx failed is given back to the day, so the day alone does not bound the cost. */
const TRIES_PER_MINUTE = 6;
const MINUTE_MS = 60_000;
/** A shorter quote proves nothing: its words may be anywhere in a long document. */
const QUOTE_LEAST_WORDS = 4;
type Answer = Extract<AskResult, { kind: 'answer' }>;

/**
 * "Ask about this update" (ADR-0039): Rx answers at once, from the update's own words and, where they do not say, from
 * the original document it rests on. A question it has no answer for is passed to a reviewing doctor then and there.
 */
@Injectable()
export class UpdatesAskingService {
  private readonly tries = new Map<string, number[]>();

  constructor(
    @Inject(UpdatesReadingService) private readonly reading: UpdatesReadingService,
    @Inject(UPDATE_DOCTORS) private readonly doctors: UpdateDoctors,
    @Inject(GroundedAskService) private readonly rx: GroundedAskService,
    @Inject(UpdatesOriginalService) private readonly originals: UpdatesOriginalService,
    @Inject(UpdatesQuestionsService) private readonly questions: UpdatesQuestionsService,
  ) {}

  async ask(doctorId: string, slug: string, b: AskUpdateBody, now = new Date()): Promise<AskUpdateResponse> {
    const { id, live } = await this.reading.readable(slug);
    if (!this.mayTry(doctorId, now.getTime())) throw new AppError('RATE_LIMITED', 'That is a lot of questions in a minute. Wait a moment and ask again.');
    const day = indiaToday(now);
    const counted = await this.doctors.reserveAsk({ id: b.id, doctorId, articleId: id, day }, UPDATE_ASKS_PER_DAY, now);
    if (counted === 'used') throw new AppError('CONFLICT', 'That question was already answered. Ask it again.');
    if (counted === 'limited') {
      log.warn('UPDATE_ASK_LIMIT', 'a doctor used the day’s answers about updates');
      throw new AppError('RX_DAILY_LIMIT', 'Rx has answered all it can about updates today. It is back tomorrow.');
    }
    const d = live.document;
    // Asked of both at once, apart: what is said to come from the update was written with nothing else in sight.
    const original = this.fromOriginal(live, b.question).catch((e: unknown) => {
      log.warn('UPDATE_ORIGINAL_UNREAD', e instanceof Error ? e.name : 'unknown', { slug });
      return null;
    });
    const reply = await this.askOf(b.question, passagesOf(d).map((p) => ({ ...p, note: d.title })));
    if (reply.kind === 'failed') {
      if (counted === 'counted') await this.doctors.releaseAsk(doctorId, b.id);
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'Rx could not answer just now.');
    }
    const left = Math.max(0, UPDATE_ASKS_PER_DAY - (await this.doctors.asked(doctorId, day)));
    const answer = reply.kind === 'answer' ? reply : await original;
    const from = reply.kind === 'answer' ? 'update' : 'original';
    log.info('UPDATE_ASKED', 'Rx was asked about an update', { slug, state: answer ? 'answer' : reply.kind, from: answer ? from : undefined });
    if (answer) {
      const c = answer.compare;
      const rows = c?.rows.map((r) => `${r.label}: ${c.columns[0]}, ${r.cells[0].text}. ${c.columns[1]}, ${r.cells[1].text}.`) ?? [];
      return { state: 'answer', from, passedOn: false, lead: answer.lead, points: [...answer.points.map((p) => p.text), ...rows], left };
    }
    const passedOn = await this.questions.passOn(doctorId, id, { id: b.id, words: b.question }, now);
    return { state: 'notInUpdate', from: 'update', passedOn, lead: reply.kind === 'notInNote' ? reply.missing : 'Rx found no sure answer to this.', points: reply.kind === 'notInNote' && reply.says ? [reply.says] : [], left };
  }

  /** The original's answer, or null. No doctor of ours read the original for it, so each line must quote it at some length, and nothing unquoted is kept. */
  private async fromOriginal(live: LiveVersion, question: string): Promise<Answer | null> {
    const note = `The original: ${live.document.source.title}`;
    const parts = await this.originals.partsFor(live, question);
    if (!parts.length) return null;
    const reply = await this.askOf(question, parts.map((p) => ({ ...p, note, section: null })));
    if (reply.kind !== 'answer') return null;
    const quoted = reply.points.every((p) => (p.quote?.split(/\s+/).length ?? 0) >= QUOTE_LEAST_WORDS);
    return quoted ? { ...reply, compare: null } : null;
  }

  private askOf(question: string, passages: ReadonlyArray<Pick<AskPassage, 'key' | 'note' | 'section' | 'text'>>): Promise<AskResult> {
    return this.rx.ask(question, [], passages.map((p) => ({ ...p, selected: false, items: [] })));
  }

  private mayTry(doctorId: string, now: number): boolean {
    const recent = (this.tries.get(doctorId) ?? []).filter((t) => t > now - MINUTE_MS);
    if (recent.length >= TRIES_PER_MINUTE) return false;
    // Doctors with nothing recent are forgotten as the map grows, so it holds a minute's askers at most.
    if (this.tries.size > 1000) for (const [k, v] of this.tries) if (v.every((t) => t <= now - MINUTE_MS)) this.tries.delete(k);
    this.tries.set(doctorId, [...recent, now]);
    return true;
  }
}
