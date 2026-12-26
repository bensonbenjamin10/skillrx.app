import { Inject, Injectable } from '@nestjs/common';
import { indiaToday } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { CatalogueService } from '../../curriculum';
import { ARTICLES, type Articles } from '../repository/articles';
import { FINDS, type Finds } from '../repository/finds';
import { beating, type Hold, STALE_MS, Stopped, UpdatesDraftingService } from './drafting.service';
import { NEWS_FEEDS, type NewsFeeds } from './ports';
import { UpdatesTouchUpService } from './touch-up.service';
import { UpdatesWriterService } from './writer.service';

const DAY_MS = 86_400_000;
/** How far back "recent advances" goes. */
const LOOK_BACK_DAYS = 365;
/** Specialties written for at the same time: each update takes minutes, and seven in a row would take a day. */
const AT_ONCE = 3;
/** Without it the year's trials are missing, and weaker papers would take their places for good. */
const NEEDED = 'PubMed';
/** Choices a run may make: some of the first will not open, or turn out not to be worth it. */
const CHOICES = 3;

/** Times a day it tries again: each may cost a choice among hundreds of papers. */
const PAUSES_MAX = 10;

/** Something it needs is down. The run falls silent, so that a tick some minutes later takes it over and tries again. */
class Paused extends Error {}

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
    @Inject(UpdatesTouchUpService) private readonly touching: UpdatesTouchUpService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** The clock's tick: every specialty that has too few, a few at a time. Again while any was filled: one that a restart had cut off may have been too fresh to take over the first time round. */
  async tick(at?: Date): Promise<void> {
    if (!this.env.UPDATES_ENGINE_ENABLED || !this.writer.available) return;
    // Drafts already waiting are put right beside the writing: that may take hours.
    const tidied = this.touching.tidy(at ?? new Date()).catch((e: unknown) => log.error('UPDATES_NOT_TIDIED', e instanceof Error ? e.name : 'unknown'));
    await this.fillAll(at);
    await tidied;
  }

  private async fillAll(at?: Date): Promise<void> {
    const all = [...this.env.UPDATES_CATCH_UP].filter(([id]) => {
      // The morning's run writes again what a doctor sends back, so a specialty needs both.
      const known = !!this.catalogue.specialty(id) && this.env.UPDATES_SPECIALTIES.includes(id);
      if (!known) log.warn('UPDATES_CATCH_UP_UNKNOWN', `${id} is not among UPDATES_SPECIALTIES`);
      return known;
    });
    for (let filled = true; filled; ) {
      filled = false;
      const todo = [...all];
      const next = async (): Promise<void> => {
        for (let one = todo.shift(); one; one = todo.shift()) if (await this.fill(one[0], one[1], at ?? new Date())) filled = true;
      };
      await Promise.all(Array.from({ length: AT_ONCE }, next));
    }
  }

  /** Whether it had something to do. Never throws: what went wrong is written down, and tomorrow it goes on. */
  private async fill(specialtyId: string, wanted: number, now: Date): Promise<boolean> {
    let runId: string | null = null;
    let written = 0;
    try {
      if ((await this.articles.titles(specialtyId)).length >= wanted) return false;
      const mine = (runId = await this.finds.claimCatchUp(specialtyId, indiaToday(now), new Date(now.getTime() - STALE_MS), now));
      if (!mine) return false;
      const hold: Hold = async () => {
        if (!(await this.finds.renewCatchUp(mine, new Date(Math.max(now.getTime(), Date.now()))))) throw new Stopped('Another run took this catch-up over.');
      };
      const note = await beating(hold, () => this.run(hold, specialtyId, wanted, now, () => written++));
      await this.finds.endCatchUp(mine, { state: 'done', written, note });
      log.info('UPDATES_CATCH_UP', note, { specialtyId, written });
    } catch (e) {
      const known = e instanceof Stopped || e instanceof Paused;
      log.error('UPDATES_CATCH_UP_FAILED', known ? e.message : e instanceof Error ? e.name : 'unknown', { specialtyId });
      if (runId && e instanceof Paused && (await this.finds.pauseCatchUp(runId).catch(() => PAUSES_MAX)) < PAUSES_MAX) return true;
      if (runId) await this.finds.endCatchUp(runId, { state: 'failed', written, note: known ? e.message : 'Something went wrong on our side. It goes on tomorrow.' }).catch(() => undefined);
    }
    return !!runId;
  }

  private async run(hold: Hold, specialtyId: string, wanted: number, now: Date, wrote: () => void): Promise<string> {
    const notes = await this.drafting.notes(specialtyId);
    const since = new Date(now.getTime() - LOOK_BACK_DAYS * DAY_MS);
    const tried = new Set<string>();
    let offered: string[] = [];
    let quiet = '';
    for (let choices = 0; ; ) {
      const have = await this.articles.titles(specialtyId);
      const room = wanted - have.length;
      if (room <= 0) return `It has its ${wanted} updates.${quiet}`;
      let planned = await this.finds.planned(specialtyId);
      if (!planned.length) {
        if (choices === CHOICES) return `It has ${have.length} of ${wanted}: the rest chosen could not be written.${quiet}`;
        if (choices++ === 0) {
          const { items, silent } = await this.feeds.best(specialtyId, since);
          if (silent.includes(NEEDED)) throw new Paused(`${NEEDED} did not answer, so nothing was chosen.`);
          await this.finds.keep(specialtyId, items, now);
          offered = items.map((i) => i.url);
          if (silent.length) quiet = ` ${silent.join(', ')} did not answer.`;
        }
        await hold();
        await this.choose(specialtyId, offered, tried, room, have);
        planned = await this.finds.planned(specialtyId);
        if (!planned.length) return `It has ${have.length} of ${wanted}: nothing else of the past year was worth an update.${quiet}`;
      }
      for (const find of planned.slice(0, room)) {
        await hold();
        await this.finds.begin(find.id);
        tried.add(find.id);
        const res = await this.drafting.tryWrite(hold, find, notes, now);
        if (res === 'written') wrote();
        if (res === 'silent') {
          // The model's trouble, not the paper's: it stays picked.
          await this.finds.unbegin(find.id);
          throw new Paused('Rx’s model did not answer.');
        }
      }
    }
  }

  private choose(specialtyId: string, urls: readonly string[], tried: ReadonlySet<string>, room: number, have: readonly string[]): Promise<void> {
    const mine = this.choosing.then(async () => {
      const offered = (await this.finds.pickable(specialtyId, urls)).filter((f) => !tried.has(f.id));
      const chosen = offered.length ? await this.writer.chooseBest(this.catalogue.subject(specialtyId), offered, have, room) : [];
      if (!chosen) throw new Paused('Rx’s model did not answer, so nothing was chosen.');
      for (const c of chosen) await this.finds.take(c.find.id, 'planned', c.why);
      log.info('UPDATES_CATCH_UP_CHOSE', `${chosen.length} of ${offered.length}`, { specialtyId, titles: chosen.map((c) => c.find.title.slice(0, 120)) });
    });
    this.choosing = mine.catch(() => undefined);
    return mine;
  }
}
