import { Inject, Injectable } from '@nestjs/common';
import type { OnboardingOptions, SegmentId } from '@skillrx/contracts';
import { DAILY_MINUTES } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { EXAMS, PILOT_SPECIALTY_ID, SEGMENTS, SPECIALTIES, subjectName, type ExamDef, type SegmentDef, type SpecialtyDef } from '../domain/catalogue';
import { usualDate } from '../domain/calendar';

/**
 * The curriculum context's use cases for onboarding: what a doctor can choose, and the usual date of an exam.
 * Other contexts (path) call this service through modules/curriculum/index.ts; they never hold the catalogue.
 */
@Injectable()
export class CatalogueService {
  constructor(@Inject(ENV) private readonly env: Pick<Env, 'STAGES_OPEN'>) {}

  /** Whether a doctor can choose this stage now (ADR-0050). A closed one stays in the catalogue for those already on it. */
  stageOpen(id: SegmentId): boolean {
    return this.env.STAGES_OPEN.includes(id);
  }

  /** What a doctor can choose: the open stages and the exams they aim for. */
  options(): OnboardingOptions {
    return this.catalogueOf(SEGMENTS.filter((s) => this.stageOpen(s.id)));
  }

  /** The closed stages, and the exams only they aim for: for the names of a goal already saved, never to be offered. */
  closed(): Pick<OnboardingOptions, 'segments' | 'exams'> {
    const open = new Set(this.options().exams.map((e) => e.id));
    const { segments, exams } = this.catalogueOf(SEGMENTS.filter((s) => !this.stageOpen(s.id)));
    return { segments, exams: exams.filter((e) => !open.has(e.id)) };
  }

  private catalogueOf(stages: readonly SegmentDef[]): OnboardingOptions {
    return {
      segments: stages.map((s) => ({ ...s, examIds: [...s.examIds] })),
      specialties: SPECIALTIES.map(({ id, name, degree, textbook }) => ({ id, name, degree, textbook })),
      exams: EXAMS.filter((e) => stages.some((s) => s.examIds.includes(e.id))).map((e) => ({
        id: e.id,
        name: e.name,
        segments: stages.filter((s) => s.examIds.includes(e.id)).map((s) => s.id),
        calendar: e.calendar,
        status: e.announcedDate ? ('announced' as const) : ('usual' as const),
        announcedDate: e.announcedDate,
      })),
      dailyMinutes: [...DAILY_MINUTES],
    };
  }

  /** What the pickers need beyond onboarding's options (ADR-0042): each specialty's shelf and other names, each exam's country. */
  pickers(): { specialties: Map<string, Pick<SpecialtyDef, 'group' | 'names'>>; countries: Map<string, string> } {
    return { specialties: new Map(SPECIALTIES.map((s) => [s.id, s])), countries: new Map(EXAMS.map((e) => [e.id, e.country])) };
  }

  /** null: a stage the catalogue does not have (a stored answer from an older catalogue). */
  segment(id: string): SegmentDef | null {
    return SEGMENTS.find((s) => s.id === id) ?? null;
  }

  specialty(id: string): SpecialtyDef | null {
    return SPECIALTIES.find((s) => s.id === id) ?? null;
  }

  exam(id: string): ExamDef | null {
    return EXAMS.find((e) => e.id === id) ?? null;
  }

  /** The textbook Rx sets for a goal: the specialty's, or the pilot subject's for stages without one. */
  textbook(specialtyId: string | null): string {
    return (this.specialty(specialtyId ?? PILOT_SPECIALTY_ID) ?? this.specialty(PILOT_SPECIALTY_ID)!).textbook;
  }

  /** The specialty a goal learns on: its own, or the pilot subject's for stages without one. */
  learningSpecialtyId(specialtyId: string | null): string {
    return this.specialty(specialtyId ?? PILOT_SPECIALTY_ID)?.id ?? PILOT_SPECIALTY_ID;
  }

  /** The subject a goal learns, as a sentence says it ("Medicine"): its specialty's, or the pilot subject's. */
  subject(specialtyId: string | null): string {
    return subjectName(this.specialty(this.learningSpecialtyId(specialtyId))!.name);
  }

  /** Minutes one pass through a specialty's notes is planned at, until the live notes add up to more. */
  plannedPassMinutes(specialtyId: string | null): number {
    return this.specialty(this.learningSpecialtyId(specialtyId))!.plannedPassMinutes;
  }

  defaultSpecialtyId(): string {
    return PILOT_SPECIALTY_ID;
  }

  usualDate(examId: string, today: string, residencyYear: number | null): string | null {
    const e = this.exam(examId);
    return e ? usualDate(e, today, residencyYear) : null;
  }
}
