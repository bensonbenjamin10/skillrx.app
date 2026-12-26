import { Inject, Injectable } from '@nestjs/common';
import { type ClaimCheck, indiaToday, type RunEngineResponse } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { currentTraceId, runWithTrace } from '../../../platform/trace';
import { TopicMapService } from '../../content';
import { CatalogueService } from '../../curriculum';
import type { StoredFind, StoredUpdate } from '../domain/model';
import { ARTICLES, type Articles } from '../repository/articles';
import { FINDS, type Finds } from '../repository/finds';
import { UpdatesCheckingService } from './checking.service';
import { hashUpdate } from './hash';
import { NEWS_FEEDS, type NewsFeeds, ORIGINALS, type Originals } from './ports';
import { type Reader, UpdatesWriterService } from './writer.service';

const DAY_MS = 86_400_000;
/** How far back a source is read; a document older than this is no longer an update. */
const LOOK_BACK_DAYS = 21;
/** A run says it is still at work this often, whatever it waits for. */
const BEAT_MS = 60_000;
/** One not heard from for this long was cut off (a deploy, a crash): its day is taken over. */
const STALE_MS = 5 * BEAT_MS;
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
    @Inject(ORIGINALS) private readonly originals: Originals,
    @Inject(UpdatesWriterService) private readonly writer: UpdatesWriterService,
    @Inject(UpdatesCheckingService) private readonly checking: UpdatesCheckingService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(TopicMapService) private readonly topics: TopicMapService,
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
    // A beat that fails is not the end: the next may pass, and `hold` stops a run whose day is gone.
    const beat = setInterval(() => void this.hold(runId, now).catch(() => undefined), BEAT_MS);
    beat.unref();
    try {
      const done = await this.run(runId, specialtyId, now);
      await this.finds.endDay(runId, { state: 'done', ...done });
      log.info('UPDATES_ENGINE_DAY', done.note, { specialtyId, found: done.found, written: done.written });
    } catch (e) {
      const why = e instanceof Stopped ? e.message : 'Something went wrong on our side. It runs again tomorrow, or now if you start it.';
      log.error('UPDATES_ENGINE_FAILED', e instanceof Stopped ? e.message : e instanceof Error ? e.name : 'unknown', { specialtyId });
      // Taken over: the day is the other run's now, and this writes nothing.
      await this.finds.endDay(runId, { state: 'failed', found: 0, written: 0, note: why }).catch(() => undefined);
    } finally {
      clearInterval(beat);
    }
  }

  /** Before each piece of slow work: is the day still this run's? */
  private async hold(runId: string, now: Date): Promise<void> {
    if (!(await this.finds.renewDay(runId, new Date(Math.max(now.getTime(), Date.now()))))) throw new Stopped('Another run took this day over.');
  }

  private async run(runId: string, specialtyId: string, now: Date): Promise<{ found: number; written: number; note: string }> {
    const since = new Date(now.getTime() - LOOK_BACK_DAYS * DAY_MS);
    const { items, silent } = await this.feeds.latest(specialtyId, since);
    const found = await this.finds.keep(specialtyId, items, now);
    const notes = (await this.topics.liveMaps(specialtyId)).flatMap((m) => m.chapters).flatMap((c) => c.topics.map((t) => ({ slug: t.slug, title: t.title })));
    const have = await this.articles.list(LISTED);
    const mine = have.filter((u) => (u.draft ?? u.live)!.document.specialties.includes(specialtyId));
    const quiet = silent.length ? ` ${silent.join(', ')} did not answer.` : '';

    let written = 0;
    const said: string[] = [];
    for (const u of mine.filter((x) => x.origin === 'engine' && x.draft?.sentBackFor && x.findId)) {
      const find = await this.finds.byId(u.findId!);
      await this.hold(runId, now);
      if (find && (await this.writeOne(runId, find, notes, u, now)) === 'written') written++;
    }
    if (written) said.push(`Wrote ${written} again as asked.`);

    const waiting = mine.filter((u) => u.draft && !u.draft.sentBackFor).length;
    if (waiting >= WAITING_MAX) return { found, written, note: `${said.join(' ')} ${waiting} drafts wait for a doctor, so nothing new was written.${quiet}`.trim() };
    const undecided = await this.finds.undecided(specialtyId, since.toISOString().slice(0, 10), 80);
    await this.hold(runId, now);
    if (!undecided.length) return { found, written, note: `${said.join(' ')} Nothing new.${quiet}`.trim() };
    const titles = mine.map((u) => (u.draft ?? u.live)!.document.title);
    const picked = new Set<string>();
    let unread = 0;
    let silentModel = false;
    // A document whose publisher turns us away gives its place to the next best one, once.
    for (let room = PICKS, go = 0; room > 0 && go < 2; go++) {
      const rest = undecided.filter((f) => !picked.has(f.id));
      const chosen = rest.length ? await this.writer.choose(this.catalogue.subject(specialtyId), rest, titles) : [];
      if (!chosen && go === 0) throw new Stopped('Rx’s model did not answer, so nothing was chosen.');
      silentModel = !chosen;
      const before = unread;
      for (const c of (chosen ?? []).slice(0, room)) {
        await this.hold(runId, now);
        picked.add(c.find.id);
        await this.finds.settle(c.find.id, { state: 'chosen', why: c.why });
        const res = await this.writeOne(runId, c.find, notes, null, now).catch(async (e: unknown) => {
          if (e instanceof Stopped) throw e;
          // One document's fault is not the day's: it counts as failed, and the next is written.
          log.error('UPDATE_NOT_WRITTEN', e instanceof Error ? e.name : 'unknown', { kind: 'fault', findId: c.find.id });
          await this.finds.settle(c.find.id, { state: 'failed', why: 'Something went wrong on our side' });
          return 'left' as const;
        });
        if (res === 'written') written++;
        if (res === 'unread') unread++;
        // One that could not be opened is not written: a paper that tells of it may still be chosen.
        else titles.push(c.find.title);
      }
      room = unread - before;
    }
    // Read once and passed over: not offered again, so tomorrow's choice is among what is new tomorrow. Not where the
    // model fell silent before a second choice: nobody passed those over.
    if (!silentModel) for (const f of undecided) if (!picked.has(f.id)) await this.finds.settle(f.id, { state: 'skipped', why: 'Not chosen that day' });
    said.push(picked.size ? `Chose ${picked.size} of ${undecided.length}.${unread ? ` ${unread} could not be opened${silentModel ? ', and Rx’s model did not answer when asked for others' : ''}.` : ''}` : `Read ${undecided.length}; none worth an update.`);
    return { found, written, note: `${said.join(' ')}${quiet}` };
  }

  private async writeOne(runId: string, find: StoredFind, notes: ReadonlyArray<{ slug: string; title: string }>, again: StoredUpdate | null, now: Date): Promise<'written' | 'left' | 'unread'> {
    const at = find.textUrl ?? find.url;
    const original = (find.text ?? (await this.originals.read(at)))?.replaceAll('\0', ''); // Postgres refuses a NUL, and a PDF may hold one
    if (!original) {
      await this.finds.settle(find.id, { state: 'failed', why: 'The original could not be opened' });
      return 'unread';
    }
    const known = new Map([[at, original]]);
    const unsure = (claims: ClaimCheck[]) => claims.filter((c) => c.state !== 'supported');
    const reader: Reader = {
      doubts: async (d) => {
        await this.hold(runId, now);
        return unsure((await this.checking.second(d, known)) ?? this.checking.first(d, known)).map((c) => `"${c.text}": ${c.why}`);
      },
      unproven: (d) => unsure(this.checking.first(d, known)).length,
    };
    const res = await this.writer.write({ find, subject: this.catalogue.subject(find.specialtyId), notes, original, sentBack: again?.draft ? { reason: again.draft.sentBackFor!, draft: again.draft.document } : null }, again?.slug ?? null, reader);
    if (res.kind !== 'written') {
      log.warn('UPDATE_NOT_WRITTEN', res.why.slice(0, 300), { kind: res.kind, source: find.sourceName, findId: find.id });
      await this.finds.settle(find.id, { state: again ? 'written' : res.kind === 'failed' ? 'failed' : 'skipped', why: res.why, text: original });
      return 'left';
    }
    const { document } = res;
    await this.hold(runId, now);
    const second = await this.checking.second(document, known);
    const claims = second ?? this.checking.first(document, known);
    await this.hold(runId, now);
    // A doctor may have acted while it was being written (discarded it, sent it back for something else, or saved one by
    // this name): theirs stands, decided under the row's lock.
    const over = again?.draft ? { hash: again.draft.hash, sentBackFor: again.draft.sentBackFor! } : null;
    const u = await this.articles.saveDraft({ document, hash: hashUpdate(document), claims, reading: second ? 'done' : 'missing', origin: 'engine', findId: find.id, actorId: null }, now, over);
    if (!u) {
      log.warn('UPDATE_NOT_WRITTEN', 'an update by this name was there already, or a doctor acted meanwhile', { kind: 'taken', slug: document.slug, findId: find.id });
      await this.finds.settle(find.id, { state: 'written', why: 'An update by this name was there already', text: original });
      return 'left';
    }
    await this.finds.settle(find.id, { state: 'written', why: 'Written', text: original });
    log.info('UPDATE_DRAFTED', `update ${u.slug}`, { origin: 'engine', claims: claims.length, secondReading: !!second, look: claims.filter((c) => c.state === 'look').length });
    return 'written';
  }
}

/** A run that ends early for a reason an admin can read. */
class Stopped extends Error {}

const indiaHour = (now: Date): number => Math.floor(((now.getTime() + 5.5 * 3_600_000) % DAY_MS) / 3_600_000);
