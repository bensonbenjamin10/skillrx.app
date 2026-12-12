import { Inject, Injectable } from '@nestjs/common';
import type { LibraryResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { CatalogueService } from '../../curriculum';
import { ShelfService } from '../../learning';
import { libraryFrom } from '../domain/library';
import { LaidPlanService } from './laid-plan.service';
import { PlanSources, topicsOf } from './plan-sources.service';

/**
 * The Library (R1-36): the live notes of a subject's textbook by the book's parts, with the doctor's state in each
 * (read, today, continue, new) and their own minutes. The same planner as Today lays the notes, so "today" and every
 * minute here are the ones Today shows. Reads the map through content's service and the doctor's states through
 * learning's (asked only about this book's notes); a fixed number of queries whatever the size of the book.
 */
@Injectable()
export class LibraryService {
  constructor(
    @Inject(LaidPlanService) private readonly plans: LaidPlanService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(PlanSources) private readonly sources: PlanSources,
    @Inject(ShelfService) private readonly shelves: ShelfService,
  ) {}

  /**
   * The doctor's own subject, or `subjectId` when they browse another. Null library: onboarding is not finished, or
   * the goal cannot be planned (the same doctors Today has no plan for, so the two never disagree).
   */
  async library(doctorId: string, subjectId: string | null, now = new Date()): Promise<LibraryResponse> {
    const mine = await this.plans.saved(doctorId, now);
    if (!mine) return { library: null };

    const ownId = this.catalogue.learningSpecialtyId(mine.goal.specialtyId);
    const subject = this.catalogue.specialty(subjectId ?? ownId);
    if (!subject) throw new AppError('NOT_FOUND', 'No such subject.');

    const laid = await this.plans.lay(doctorId, mine.goal, mine.when, subject.id);
    // Only this book's notes, with the finishes already read: nothing is asked of the database twice.
    const shelf = await this.shelves.shelf(doctorId, { slugs: laid.topics.map((t) => t.slug), finished: laid.finished });
    return {
      library: libraryFrom({
        subject: { id: subject.id, name: subject.name, textbook: subject.textbook },
        own: subject.id === ownId,
        map: laid.map,
        plan: laid.plan,
        week: mine.when.week,
        shelf,
        elsewhere: laid.map?.chapters.length ? null : await this.elsewhere(subject.id),
      }),
    };
  }

  /** While a subject has no notes: the pilot subject, when it is another one and has notes to open meanwhile. */
  private async elsewhere(subjectId: string): Promise<{ id: string; name: string; notes: number } | null> {
    const pilot = this.catalogue.specialty(this.catalogue.defaultSpecialtyId());
    if (!pilot || pilot.id === subjectId) return null;
    const notes = topicsOf(await this.sources.map(pilot.id)).length;
    return notes ? { id: pilot.id, name: pilot.name, notes } : null;
  }
}
