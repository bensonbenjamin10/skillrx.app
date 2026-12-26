import { Inject, Injectable } from '@nestjs/common';
import { INDIA_TIME_ZONE, indiaToday, readingDate, type OnboardingOptions, type PublicPathPreview, type PublicPreviewOptions, type PublicPreviewParams } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { CatalogueService } from '../../curriculum';
import { plan, type MapTopic, type Plan } from '../domain/planner';
import { previewFor } from '../domain/preview';
import { applyUpdate } from '../domain/profile';
import { finishesOf, finishOf } from '../domain/public-finish';
import { choiceOf, examWhen, wordsOf } from '../domain/public-preview';
import { passOf, PlanSources } from './plan-sources.service';
import { ProfileService } from './profile.service';
import { TasterService } from './taster.service';

/** How long a subject's live map, and the plans made over it, are held in memory. */
export const PUBLIC_PREVIEW_HOLD_MS = 60_000;

interface Held {
  until: number;
  topics: Promise<MapTopic[]>;
  /** The plans already made over this map, by the day and the choice. Only choices the catalogue offers get here. */
  plans: Map<string, PublicPathPreview>;
  /**
   * The topics laid over this map, by the day, the stage and the daily time: what a set exam date never changes, so a
   * plan with `?date=` lays nothing new (at most days × stages × daily times entries in a minute).
   */
  laid: Map<string, Plan>;
}

/**
 * The plan preview of the public website (spine step 1 scaffolding: it brings a doctor to the sign-up). It reads no
 * doctor and writes nothing. The goal is made by onboarding's own rules, the numbers by the goal step's preview, and
 * tonight's topic and the next ones by the planner, for a doctor who starts today with nothing read.
 *
 * Anyone may call it, so its cost is bounded here: a subject's live map is read at most once in
 * PUBLIC_PREVIEW_HOLD_MS, and each choice's plan is made at most once over that map. The catalogue offers a few
 * hundred choices; a choice it does not offer is refused before any read and never held.
 */
@Injectable()
export class PublicPreviewService {
  private readonly held = new Map<string, Held>();
  /** Every specialty's count of live notes (the picker's "545 notes"), read once in the same hold. */
  private counts: { until: number; read: Promise<Map<string, number>> } | null = null;

  constructor(
    @Inject(PlanSources) private readonly sources: PlanSources,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(ProfileService) private readonly profile: ProfileService,
    @Inject(TasterService) private readonly taster: TasterService,
  ) {}

  /**
   * `date`: the exam date she set (the app's opening, ADR-0034). Such a plan is made each time and never held: the
   * held plans stay bounded by the catalogue's choices.
   */
  async preview(params: PublicPreviewParams, now = new Date(), asked?: string): Promise<PublicPathPreview> {
    // Two days, as in the app. The goal (and so the exam's usual date) is made on India's calendar day, as a save of
    // the goal is. The plan is laid on the reading day, as Today's is: "tonight" at 1 am is still yesterday's evening.
    const today = readingDate(now, INDIA_TIME_ZONE);
    // A date that is the exam's usual date is no date of hers: the plan is the usual one, and may be held.
    const usual = asked ? this.usualDate(params, now) : null;
    const date = asked && asked !== usual ? asked : undefined;
    const choice = choiceOf(params, this.profile.view, date);
    if (!choice.ok) throw new AppError('VALIDATION_FAILED', choice.message);
    const goal = applyUpdate(null, choice.body, this.profile.view, indiaToday(now), now);
    if (!goal.ok) throw new AppError('VALIDATION_FAILED', goal.message);
    const { segment, specialtyId, residencyYear, examId, targetDate, dailyMinutes } = goal.state;
    if (!segment || !examId || !targetDate || !dailyMinutes) throw new AppError('INTERNAL', 'a finished goal lacks an answer');

    const held = this.live(specialtyId, now.getTime());
    const key = [today, segment, specialtyId, residencyYear, examId, targetDate, dailyMinutes].join('/');
    const made = date ? undefined : held.plans.get(key);
    if (made) return made;

    const [topics, counts] = await Promise.all([held.topics, this.liveCounts(now.getTime())]);
    const pass = passOf(topics, segment, this.catalogue.plannedPassMinutes(specialtyId));
    const preview = previewFor(today, targetDate, dailyMinutes, pass.minutes, pass.provisional);
    const layAt = (minutes: number): Plan => {
      const at = [today, segment, minutes].join('/');
      const kept = held.laid.get(at);
      if (kept) return kept;
      const made = plan({ topics, tasterSlug: this.taster.slug(), segment, dailyMinutes: minutes, start: today, today, finished: [] });
      held.laid.set(at, made);
      return made;
    };
    const laid = layAt(dailyMinutes);
    const exam = this.catalogue.exam(examId)!;
    const unread = laid.queue.filter((t) => !t.done);
    const ends = {
      today,
      exam: { name: exam.name, date: targetDate },
      dailyMinutes,
      notes: unread.length,
      finishDayAt: (m: number) => layAt(m).finishDay,
      offered: this.catalogue.options().dailyMinutes,
    };
    const answer: PublicPathPreview = {
      options: this.options(counts),
      chosen: { segment, specialtyId, residencyYear, examId, dailyMinutes, targetDate },
      ...wordsOf({
        today,
        stage: this.catalogue.segment(segment)!,
        subject: this.catalogue.subject(specialtyId),
        residencyYear,
        exam: { name: exam.name, kind: exam.calendar.kind, announced: exam.announcedDate === targetDate, changed: !!date },
        targetDate,
        dailyMinutes,
        preview,
        queue: unread,
      }),
      finish: finishOf(ends),
      finishes: finishesOf(ends),
      preview,
    };
    if (!date) held.plans.set(key, answer);
    return answer;
  }

  /** The exam's usual date for this choice, as onboarding makes it; null for a choice it refuses (refused below). */
  private usualDate(params: PublicPreviewParams, now: Date): string | null {
    const choice = choiceOf(params, this.profile.view);
    if (!choice.ok) return null;
    const goal = applyUpdate(null, choice.body, this.profile.view, indiaToday(now), now);
    return goal.ok ? goal.state.targetDate : null;
  }

  /** What a visitor can choose. No textbook: the public words never name a book. */
  private options(counts: ReadonlyMap<string, number>): PublicPreviewOptions {
    const o = this.catalogue.options();
    const p = this.catalogue.pickers();
    const stagesAndExams = ({ segments, exams }: Pick<OnboardingOptions, 'segments' | 'exams'>) => ({
      segments: segments.map(({ id, title, subtitle, hasSpecialty, hasResidencyYear, examIds }) => ({ id, title, subtitle, hasSpecialty, hasResidencyYear, examIds })),
      exams: exams.map(({ id, name, calendar, announcedDate }) => ({ id, name, calendar, announcedDate, when: examWhen(calendar, announcedDate), country: p.countries.get(id) ?? '' })),
    });
    return {
      ...stagesAndExams(o),
      closed: stagesAndExams(this.catalogue.closed()),
      specialties: o.specialties.map(({ id, name, degree }) => ({ id, name, short: this.catalogue.subject(id), degree, group: p.specialties.get(id)!.group, names: [...p.specialties.get(id)!.names], notes: counts.get(id) ?? 0 })),
      dailyMinutes: o.dailyMinutes,
    };
  }

  /** Every specialty's live count, read at most once in PUBLIC_PREVIEW_HOLD_MS. A read that fails is not held. */
  private liveCounts(at: number): Promise<Map<string, number>> {
    if (this.counts && this.counts.until > at) return this.counts.read;
    const fresh = { until: at + PUBLIC_PREVIEW_HOLD_MS, read: this.sources.liveCounts() };
    this.counts = fresh;
    fresh.read.catch(() => {
      if (this.counts === fresh) this.counts = null;
    });
    return fresh.read;
  }

  /** The live map of the subject a goal learns on, read at most once in PUBLIC_PREVIEW_HOLD_MS. A read that fails is not held. */
  private live(specialtyId: string | null, at: number): Held {
    const subject = this.catalogue.learningSpecialtyId(specialtyId);
    const now = this.held.get(subject);
    if (now && now.until > at) return now;
    const fresh: Held = { until: at + PUBLIC_PREVIEW_HOLD_MS, topics: this.sources.topics(specialtyId), plans: new Map(), laid: new Map() };
    this.held.set(subject, fresh);
    fresh.topics.catch(() => {
      if (this.held.get(subject) === fresh) this.held.delete(subject);
    });
    return fresh;
  }
}
