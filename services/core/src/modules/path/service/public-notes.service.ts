import { Inject, Injectable } from '@nestjs/common';
import type { PublicNotes } from '@skillrx/contracts';
import { CatalogueService } from '../../curriculum';
import { subjectOf } from '../domain/public-notes';
import { PlanSources } from './plan-sources.service';

/** How long the list is held in memory: a note published now is in it after this. */
export const PUBLIC_NOTES_HOLD_MS = 60_000;

/**
 * Every live note's title for the public website (ADR-0047; scaffolding for spine step 1). It reads no doctor. Anyone may
 * call it, so the books are read at most once in PUBLIC_NOTES_HOLD_MS.
 */
@Injectable()
export class PublicNotesService {
  private held: { until: number; read: Promise<PublicNotes> } | null = null;

  constructor(
    @Inject(PlanSources) private readonly sources: PlanSources,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
  ) {}

  list(now = Date.now()): Promise<PublicNotes> {
    if (this.held && this.held.until > now) return this.held.read;
    const held = { until: now + PUBLIC_NOTES_HOLD_MS, read: this.read() };
    this.held = held;
    // A read that fails is not held: the next visitor's asks again.
    held.read.catch(() => {
      if (this.held === held) this.held = null;
    });
    return held.read;
  }

  private async read(): Promise<PublicNotes> {
    const subjects = await Promise.all(this.catalogue.options().specialties.map(async ({ id }) => subjectOf(id, this.catalogue.subject(id), await this.sources.books(id))));
    return { subjects: subjects.filter((s) => s !== null) };
  }
}
