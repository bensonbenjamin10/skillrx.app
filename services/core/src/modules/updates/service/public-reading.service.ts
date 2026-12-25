import { Inject, Injectable } from '@nestjs/common';
import { PUBLIC_UPDATES_MAX, type PublicUpdate, type PublicUpdates } from '@skillrx/contracts';
import { CatalogueService } from '../../curriculum';
import { toPublicCard, toPublicUpdate } from '../domain/public-view';
import { ARTICLES, type Articles } from '../repository/articles';
import { UpdatesReadingService } from './reading.service';

/** Updates as anyone reads them on the public website (ADR-0047): signed off and live, and nothing about any doctor. */
@Injectable()
export class UpdatesPublicReadingService {
  constructor(
    @Inject(ARTICLES) private readonly articles: Articles,
    @Inject(UpdatesReadingService) private readonly reading: UpdatesReadingService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
  ) {}

  async list(): Promise<PublicUpdates> {
    return { updates: (await this.articles.latest(PUBLIC_UPDATES_MAX)).map((u) => toPublicCard(u.live, this.subjects(u.live.document.specialties))) };
  }

  async one(slug: string): Promise<PublicUpdate> {
    const { live } = await this.reading.readable(slug);
    return toPublicUpdate(live, this.subjects(live.document.specialties), await this.reading.titles(live.document.notes.map((n) => n.slug)));
  }

  /** The ones the catalogue still has. */
  private subjects(ids: readonly string[]) {
    return ids.flatMap((id) => (this.catalogue.specialty(id) ? [{ id, name: this.catalogue.subject(id) }] : []));
  }
}
