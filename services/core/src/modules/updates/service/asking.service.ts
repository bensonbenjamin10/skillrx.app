import { Inject, Injectable } from '@nestjs/common';
import { type AskUpdateBody, type AskUpdateResponse, indiaToday, type PostUpdateQuestionBody, UPDATE_ASKS_PER_DAY, UPDATE_QUESTIONS_OPEN_MAX, type UpdateQuestion } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { GroundedAskService } from '../../ai';
import { passagesOf, toQuestion } from '../domain/view';
import { UPDATE_DOCTORS, type UpdateDoctors } from '../repository/doctors';
import { UpdatesReadingService } from './reading.service';

/** Tries a minute, a doctor, a replica: an ask Rx failed is given back to the day, so the day alone does not bound the cost. */
const TRIES_PER_MINUTE = 6;
const MINUTE_MS = 60_000;

/**
 * "Ask about this update" (ADR-0038 §6): Rx answers first, only from the update's own words; what it does not say, the
 * doctor may send to a reviewing doctor, whose answer stands under the update for everyone, with no asker named.
 */
@Injectable()
export class UpdatesAskingService {
  private readonly tries = new Map<string, number[]>();

  constructor(
    @Inject(UpdatesReadingService) private readonly reading: UpdatesReadingService,
    @Inject(UPDATE_DOCTORS) private readonly doctors: UpdateDoctors,
    @Inject(GroundedAskService) private readonly rx: GroundedAskService,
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
    const reply = await this.rx.ask(b.question, [], passagesOf(d).map((p) => ({ ...p, note: d.title, selected: false, items: [] })));
    if (reply.kind === 'failed') {
      if (counted === 'counted') await this.doctors.releaseAsk(doctorId, b.id);
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'Rx could not answer just now.');
    }
    const left = Math.max(0, UPDATE_ASKS_PER_DAY - (await this.doctors.asked(doctorId, day)));
    log.info('UPDATE_ASKED', 'Rx was asked about an update', { slug, state: reply.kind });
    if (reply.kind === 'answer') {
      const rows = reply.compare?.rows.map((r) => `${r.label}: ${reply.compare!.columns[0]}, ${r.cells[0].text}. ${reply.compare!.columns[1]}, ${r.cells[1].text}.`) ?? [];
      return { state: 'answer', lead: reply.lead, points: [...reply.points.map((p) => p.text), ...rows], left };
    }
    return { state: 'notInUpdate', lead: reply.kind === 'notInNote' ? reply.missing : 'This update does not say.', points: reply.kind === 'notInNote' && reply.says ? [reply.says] : [], left };
  }

  async question(doctorId: string, slug: string, b: PostUpdateQuestionBody, now = new Date()): Promise<UpdateQuestion> {
    const { id } = await this.reading.readable(slug);
    const kept = await this.doctors.ask({ id: b.id, doctorId, articleId: id, words: b.words }, UPDATE_QUESTIONS_OPEN_MAX, now);
    if (kept.kind === 'taken') throw new AppError('CONFLICT', 'That question id was already used.');
    if (kept.kind === 'limited') throw new AppError('RATE_LIMITED', `You have ${UPDATE_QUESTIONS_OPEN_MAX} questions waiting. Once one is answered, you can send another.`);
    log.info('UPDATE_QUESTION', 'a doctor asked a reviewing doctor about an update', { slug, questionId: b.id });
    return toQuestion(kept.question, doctorId);
  }

  async takeBack(doctorId: string, id: string): Promise<{ id: string }> {
    await this.doctors.takeBack(doctorId, id);
    return { id };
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
