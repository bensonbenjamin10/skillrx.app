import { Inject, Injectable } from '@nestjs/common';
import { PUBLIC_UPDATES_MAX, type PublicUpdate, type PublicUpdates } from '@skillrx/contracts';
import { Hold } from '../../../platform/hold';
import { CatalogueService } from '../../curriculum';
import { toPublicCard, toPublicUpdate } from '../domain/public-view';
import { ARTICLES, type Articles } from '../repository/articles';
import { UpdatesReadingService } from './reading.service';

/** How long an answer is held in memory: a withdrawn update is gone from here after this. */
export const PUBLIC_UPDATES_HOLD_MS = 60_000;

/** Updates as anyone reads them on the public website (ADR-0047): signed off and live, and nothing about any doctor. */
@Injectable()
export class UpdatesPublicReadingService {
  private readonly lists = new Hold<PublicUpdates>(PUBLIC_UPDATES_HOLD_MS);
  /** By slug. One that is not live is a refusal, and so never held. */
  private readonly ones = new Hold<PublicUpdate>(PUBLIC_UPDATES_HOLD_MS);

  constructor(
    @Inject(ARTICLES) private readonly articles: Articles,
    @Inject(UpdatesReadingService) private readonly reading: UpdatesReadingService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
  ) {}

  list(now = Date.now()): Promise<PublicUpdates> {
    return this.lists.get('all', () => this.readList(), now);
  }

  one(slug: string, now = Date.now()): Promise<PublicUpdate> {
    return this.ones.get(slug, () => this.readOne(slug), now);
  }

  private async readList(): Promise<PublicUpdates> {
    return { updates: (await this.articles.latest(PUBLIC_UPDATES_MAX)).map((u) => toPublicCard(u.live, this.subjects(u.live.document.specialties))) };
  }

  private async readOne(slug: string): Promise<PublicUpdate> {
    const { live } = await this.reading.readable(slug);
    return toPublicUpdate(live, this.subjects(live.document.specialties), await this.reading.titles(live.document.notes.map((n) => n.slug)));
  }

  /** The ones the catalogue still has. */
  private subjects(ids: readonly string[]) {
    return ids.flatMap((id) => (this.catalogue.specialty(id) ? [{ id, name: this.catalogue.subject(id) }] : []));
  }
}
