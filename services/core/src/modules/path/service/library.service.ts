import { Inject, Injectable } from '@nestjs/common';
import { dateInZone, daysBetween, indiaToday, INDIA_TIME_ZONE, type LibraryResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { CatalogueService } from '../../curriculum';
import { ProgressService, ShelfService } from '../../learning';
import { libraryFrom } from '../domain/library';
import { plan } from '../domain/planner';
import { current } from '../domain/profile';
import { planStart } from '../domain/switch';
import { PROFILES, REMINDERS, type Profiles, type Reminders } from '../repository/profiles';
import { PlanSources, topicsOf } from './plan-sources.service';
import { ProfileService } from './profile.service';
import { TasterService } from './taster.service';

/**
 * The Library (R1-36): the live notes of a subject's textbook by the book's parts, with the doctor's state in each
 * (read, today, continue, new) and their own minutes. The same planner as Today lays the notes, so "today" and every
 * minute here are the ones Today shows. Reads the map through content's service and the doctor's states through
 * learning's (asked only about this book's notes); a fixed number of queries whatever the size of the book.
 */
@Injectable()
export class LibraryService {
  constructor(
    @Inject(PROFILES) private readonly profiles: Profiles,
    @Inject(REMINDERS) private readonly reminders: Reminders,
    @Inject(ProfileService) private readonly profileService: ProfileService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(PlanSources) private readonly sources: PlanSources,
    @Inject(ProgressService) private readonly progress: ProgressService,
    @Inject(ShelfService) private readonly shelves: ShelfService,
    @Inject(TasterService) private readonly taster: TasterService,
  ) {}

  /** The doctor's own subject, or `subjectId` when they browse another. Null library: onboarding is not finished. */
  async library(doctorId: string, subjectId: string | null, now = new Date()): Promise<LibraryResponse> {
    const [stored, settings] = await Promise.all([this.profiles.find(doctorId), this.reminders.settings(doctorId)]);
    const started = stored?.completedAt ? planStart(stored) : null;
    if (!stored || !started) return { library: null };
    const s = current(stored, this.profileService.view, indiaToday(now));
    if (!s.segment || !s.dailyMinutes) return { library: null };

    const ownId = this.catalogue.learningSpecialtyId(s.specialtyId);
    const subject = this.catalogue.specialty(subjectId ?? ownId);
    if (!subject) throw new AppError('NOT_FOUND', 'No such subject.');
    const own = subject.id === ownId;

    const tz = settings.timezone ?? INDIA_TIME_ZONE;
    const today = dateInZone(now, tz);
    const start = dateInZone(started, tz) < today ? dateInZone(started, tz) : today;
    const [map, finished] = await Promise.all([this.sources.map(subject.id), this.progress.finished(doctorId)]);
    const topics = topicsOf(map);
    // Only this book's notes, with the finishes already read: nothing is asked of the database twice.
    const shelf = await this.shelves.shelf(doctorId, { slugs: topics.map((t) => t.slug), finished });
    const laid = plan({
      topics,
      tasterSlug: this.taster.slug(),
      segment: s.segment,
      dailyMinutes: s.dailyMinutes,
      start,
      today,
      finished: finished.map((f) => ({ slug: f.topicSlug, date: dateInZone(f.completedAt, tz), readingSeconds: f.readingSeconds })),
    });
    return {
      library: libraryFrom({
        subject: { id: subject.id, name: subject.name, textbook: subject.textbook },
        own,
        map,
        plan: laid,
        week: Math.floor(Math.max(0, daysBetween(start, today)) / 7) + 1,
        shelf,
        elsewhere: map?.chapters.length ? null : await this.elsewhere(subject.id),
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
