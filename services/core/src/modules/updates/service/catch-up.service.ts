import { Inject, Injectable } from '@nestjs/common';
import { indiaToday } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { CatalogueService } from '../../curriculum';
import { ARTICLES, type Articles } from '../repository/articles';
import { FINDS, type Finds } from '../repository/finds';
import { beating, type Hold, STALE_MS, Stopped, UpdatesDraftingService } from './drafting.service';
import { NEWS_FEEDS, type NewsFeeds } from './ports';
import { UpdatesWriterService } from './writer.service';

const DAY_MS = 86_400_000;
/** How far back "recent advances" goes. */
const LOOK_BACK_DAYS = 365;
/** Specialties written for at the same time: each update takes minutes, and seven in a row would take a day. */
const AT_ONCE = 3;
/** The most the chooser reads. */
const OFFERED = 400;
const LISTED = 1000;
/** Choices a run may make: some of the first will not open, or turn out not to be worth it. */
const CHOICES = 3;

/**
 * The catch-up (ADR-0048): a specialty with fewer updates than UPDATES_CATCH_UP asks for is filled from the best of the
 * past year. It picks what is missing, keeps the picks, and writes them one by one, so that a deploy loses at most the
 * one being written. Like the engine it only ever leaves drafts.
 */
@Injectable()
export class UpdatesCatchUpService {
  /** Choices are made one after another, so that two specialties never pick the same paper. */
  private choosing: Promise<unknown> = Promise.resolve();

  constructor(
    @Inject(FINDS) private readonly finds: Finds,
    @Inject(ARTICLES) private readonly articles: Articles,
    @Inject(NEWS_FEEDS) private readonly feeds: NewsFeeds,
    @Inject(UpdatesWriterService) private readonly writer: UpdatesWriterService,
    @Inject(UpdatesDraftingService) private readonly drafting: UpdatesDraftingService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** The clock's tick: every specialty that has too few, a few at a time. */
  async tick(at?: Date): Promise<void> {
    if (!this.env.UPDATES_ENGINE_ENABLED || !this.writer.available) return;
    const todo = [...this.env.UPDATES_CATCH_UP].filter(([id]) => this.catalogue.specialty(id));
    const next = async (): Promise<void> => {
      for (let one = todo.shift(); one; one = todo.shift()) await this.fill(one[0], one[1], at ?? new Date());
    };
    await Promise.all(Array.from({ length: AT_ONCE }, next));
  }

  /** Never throws: what went wrong is written down, and tomorrow it goes on. */
  private async fill(specialtyId: string, wanted: number, now: Date): Promise<void> {
    if ((await this.have(specialtyId)).length >= wanted) return;
    const runId = await this.finds.claimCatchUp(specialtyId, indiaToday(now), new Date(now.getTime() - STALE_MS), now);
    if (!runId) return;
    const hold: Hold = async () => {
      if (!(await this.finds.renewCatchUp(runId, new Date(Math.max(now.getTime(), Date.now()))))) throw new Stopped('Another run took this catch-up over.');
    };
    let written = 0;
    try {
      const note = await beating(hold, () => this.run(hold, specialtyId, wanted, now, () => written++));
      await this.finds.endCatchUp(runId, { state: 'done', written, note });
      log.info('UPDATES_CATCH_UP', note, { specialtyId, written });
    } catch (e) {
      const why = e instanceof Stopped ? e.message : 'Something went wrong on our side. It goes on tomorrow.';
      log.error('UPDATES_CATCH_UP_FAILED', e instanceof Stopped ? e.message : e instanceof Error ? e.name : 'unknown', { specialtyId });
      await this.finds.endCatchUp(runId, { state: 'failed', written, note: why }).catch(() => undefined);
    }
  }

  private async run(hold: Hold, specialtyId: string, wanted: number, now: Date, wrote: () => void): Promise<string> {
    const notes = await this.drafting.notes(specialtyId);
    const since = new Date(now.getTime() - LOOK_BACK_DAYS * DAY_MS);
    let quiet = '';
    for (let choices = 0; ; ) {
      const have = await this.have(specialtyId);
      const room = wanted - have.length;
      if (room <= 0) return `It has its ${wanted} updates.${quiet}`;
      let planned = await this.finds.planned(specialtyId);
      if (!planned.length) {
        if (choices === CHOICES) return `It has ${have.length} of ${wanted}: the rest chosen could not be written.${quiet}`;
        if (choices++ === 0) {
          const { items, silent } = await this.feeds.best(specialtyId, since);
          await this.finds.keep(specialtyId, items, now);
          if (silent.length) quiet = ` ${silent.join(', ')} did not answer.`;
        }
        await hold();
        await this.choose(specialtyId, since, room, have);
        planned = await this.finds.planned(specialtyId);
        if (!planned.length) return `It has ${have.length} of ${wanted}: nothing else of the past year was worth an update.${quiet}`;
      }
      for (const find of planned.slice(0, room)) {
        await hold();
        await this.finds.begin(find.id);
        if ((await this.drafting.tryWrite(hold, find, notes, now)) === 'written') wrote();
      }
    }
  }

  private choose(specialtyId: string, since: Date, room: number, have: readonly string[]): Promise<void> {
    const mine = this.choosing.then(async () => {
      const offered = await this.finds.pickable(specialtyId, since.toISOString().slice(0, 10), OFFERED);
      const chosen = offered.length ? await this.writer.chooseBest(this.catalogue.subject(specialtyId), offered, have, room) : [];
      if (!chosen) throw new Stopped('Rx’s model did not answer, so nothing was chosen.');
      for (const c of chosen) await this.finds.settle(c.find.id, { state: 'planned', why: c.why });
      log.info('UPDATES_CATCH_UP_CHOSE', `${chosen.length} of ${offered.length}`, { specialtyId, titles: chosen.map((c) => c.find.title.slice(0, 120)) });
    });
    this.choosing = mine.catch(() => undefined);
    return mine;
  }

  /** The titles of the updates it has: live, or waiting for a doctor. */
  private async have(specialtyId: string): Promise<string[]> {
    return (await this.articles.list(LISTED)).filter((u) => (u.draft || !u.withdrawn) && (u.draft ?? u.live)!.document.specialties.includes(specialtyId)).map((u) => (u.draft ?? u.live)!.document.title);
  }
}
