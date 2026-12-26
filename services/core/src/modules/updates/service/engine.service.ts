import { Inject, Injectable } from '@nestjs/common';
import { indiaToday, type RunEngineResponse } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { currentTraceId, runWithTrace } from '../../../platform/trace';
import { CatalogueService } from '../../curriculum';
import { ARTICLES, type Articles } from '../repository/articles';
import { FINDS, type Finds } from '../repository/finds';
import { beating, type Hold, STALE_MS, Stopped, UpdatesDraftingService } from './drafting.service';
import { NEWS_FEEDS, type NewsFeeds } from './ports';
import { UpdatesWriterService } from './writer.service';

const DAY_MS = 86_400_000;
/** How far back a source is read; a document older than this is no longer an update. */
const LOOK_BACK_DAYS = 21;
/** Drafts waiting for a doctor: past this many the engine writes no new ones until some are read. */
const WAITING_MAX = 6;
/** The India hour a day's run starts from, so drafts wait when the reviewing doctor starts the day. */
const FROM_HOUR = 5;
const LISTED = 200;
/** New updates a day, at most, for one specialty. */
const PICKS = 2;

/**
 * The content engine (ADR-0038 §3): once an India day for each specialty it reads the sources, chooses at most two
 * things worth a doctor's time, writes each from its original with drawings, checks every claim, and leaves a draft.
 * It can never publish: only a doctor's sign-off does (review.service).
 */
@Injectable()
export class UpdatesEngineService {
  private readonly running = new Set<Promise<void>>();

  constructor(
    @Inject(FINDS) private readonly finds: Finds,
    @Inject(ARTICLES) private readonly articles: Articles,
    @Inject(NEWS_FEEDS) private readonly feeds: NewsFeeds,
    @Inject(UpdatesWriterService) private readonly writer: UpdatesWriterService,
    @Inject(UpdatesDraftingService) private readonly drafting: UpdatesDraftingService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** The clock's tick: the day's run for each specialty it is switched on for, one after another. */
  async tick(at?: Date): Promise<void> {
    if (!this.env.UPDATES_ENGINE_ENABLED || !this.writer.available) return;
    for (const id of this.env.UPDATES_SPECIALTIES) {
      if (!this.catalogue.specialty(id)) continue;
      // The time of its own claim, not of the tick: the specialties before it may have taken an hour.
      const now = at ?? new Date();
      if (indiaHour(now) < FROM_HOUR) return;
      const runId = await this.claim(id, false, now);
      if (runId) await this.work(runId, id, now);
    }
  }

  /** An admin's own run, today's again if it is over. It goes on after the answer. */
  async start(specialtyId: string, now = new Date()): Promise<RunEngineResponse> {
    if (!this.catalogue.specialty(specialtyId)) throw new AppError('NOT_FOUND', 'There is no such specialty.');
    if (!this.env.UPDATES_ENGINE_ENABLED) return { started: false, why: 'The engine is switched off (UPDATES_ENGINE_ENABLED).' };
    if (!this.writer.available) return { started: false, why: 'Rx’s model is not set up here.' };
    const runId = await this.claim(specialtyId, true, now);
    if (!runId) return { started: false, why: 'Today’s run is under way.' };
    const run: Promise<void> = runWithTrace(currentTraceId(), () => this.work(runId, specialtyId, now)).finally(() => this.running.delete(run));
    this.running.add(run);
    return { started: true, why: 'Reading the sources now. Drafts appear in a few minutes.' };
  }

  async idle(): Promise<void> {
    await Promise.all([...this.running]);
  }

  private claim(specialtyId: string, again: boolean, now: Date): Promise<string | null> {
    return this.finds.claimDay(specialtyId, indiaToday(now), again, new Date(now.getTime() - STALE_MS), now);
  }

  /** Never throws: a failed day is written down as one, and tomorrow's still runs. */
  private async work(runId: string, specialtyId: string, now: Date): Promise<void> {
    const hold: Hold = async () => {
      if (!(await this.finds.renewDay(runId, new Date(Math.max(now.getTime(), Date.now()))))) throw new Stopped('Another run took this day over.');
    };
    try {
      const done = await beating(hold, () => this.run(hold, specialtyId, now));
      await this.finds.endDay(runId, { state: 'done', ...done });
      log.info('UPDATES_ENGINE_DAY', done.note, { specialtyId, found: done.found, written: done.written });
    } catch (e) {
      const why = e instanceof Stopped ? e.message : 'Something went wrong on our side. It runs again tomorrow, or now if you start it.';
      log.error('UPDATES_ENGINE_FAILED', e instanceof Stopped ? e.message : e instanceof Error ? e.name : 'unknown', { specialtyId });
      // Taken over: the day is the other run's now, and this writes nothing.
      await this.finds.endDay(runId, { state: 'failed', found: 0, written: 0, note: why }).catch(() => undefined);
    }
  }

  private async run(hold: Hold, specialtyId: string, now: Date): Promise<{ found: number; written: number; note: string }> {
    const since = new Date(now.getTime() - LOOK_BACK_DAYS * DAY_MS);
    const { items, silent } = await this.feeds.latest(specialtyId, since);
    const found = await this.finds.keep(specialtyId, items, now);
    const notes = await this.drafting.notes(specialtyId);
    const have = await this.articles.list(LISTED);
    const mine = have.filter((u) => (u.draft ?? u.live)!.document.specialties.includes(specialtyId));
    const quiet = silent.length ? ` ${silent.join(', ')} did not answer.` : '';

    let written = 0;
    const said: string[] = [];
    for (const u of mine.filter((x) => x.origin === 'engine' && x.draft?.sentBackFor && x.findId)) {
      const find = await this.finds.byId(u.findId!);
      await hold();
      if (find && (await this.drafting.write(hold, find, notes, u, now)) === 'written') written++;
    }
    if (written) said.push(`Wrote ${written} again as asked.`);

    // Those of a catch-up are older news, and do not keep today's from being written.
    const unread = mine.filter((u) => u.draft && !u.draft.sentBackFor);
    const waiting = unread.length - (await this.finds.caughtUp(unread.flatMap((u) => (u.findId ? [u.findId] : [])))).size;
    if (waiting >= WAITING_MAX) return { found, written, note: `${said.join(' ')} ${waiting} drafts wait for a doctor, so nothing new was written.${quiet}`.trim() };
    const undecided = await this.finds.undecided(specialtyId, since.toISOString().slice(0, 10), 80);
    await hold();
    if (!undecided.length) return { found, written, note: `${said.join(' ')} Nothing new.${quiet}`.trim() };
    const titles = mine.map((u) => (u.draft ?? u.live)!.document.title);
    const picked = new Set<string>();
    let shut = 0;
    let silentModel = false;
    // A document whose publisher turns us away gives its place to the next best one, once.
    for (let room = PICKS, go = 0; room > 0 && go < 2; go++) {
      const rest = undecided.filter((f) => !picked.has(f.id));
      const chosen = rest.length ? await this.writer.choose(this.catalogue.subject(specialtyId), rest, titles) : [];
      if (!chosen && go === 0) throw new Stopped('Rx’s model did not answer, so nothing was chosen.');
      silentModel = !chosen;
      const before = shut;
      for (const c of (chosen ?? []).slice(0, room)) {
        await hold();
        picked.add(c.find.id);
        if (!(await this.finds.take(c.find.id, 'chosen', c.why))) continue; // a catch-up has it
        const res = await this.drafting.tryWrite(hold, c.find, notes, now);
        if (res === 'written') written++;
        if (res === 'unread') shut++;
        // One that could not be opened is not written: a paper that tells of it may still be chosen.
        else titles.push(c.find.title);
      }
      room = shut - before;
    }
    // Read once and passed over: not offered again, so tomorrow's choice is among what is new tomorrow. Not where the
    // model fell silent before a second choice: nobody passed those over.
    if (!silentModel) await this.finds.pass(undecided.filter((f) => !picked.has(f.id)).map((f) => f.id), 'Not chosen that day');
    said.push(picked.size ? `Chose ${picked.size} of ${undecided.length}.${shut ? ` ${shut} could not be opened${silentModel ? ', and Rx’s model did not answer when asked for others' : ''}.` : ''}` : `Read ${undecided.length}; none worth an update.`);
    return { found, written, note: `${said.join(' ')}${quiet}` };
  }
}

export const indiaHour = (now: Date): number => Math.floor(((now.getTime() + 5.5 * 3_600_000) % DAY_MS) / 3_600_000);
