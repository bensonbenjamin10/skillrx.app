import { setTimeout as sleep } from 'node:timers/promises';
import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { type AdminUpdateDetail, type AdminUpdateList, correctUpdate, type PublishUpdateBody, type RewordUpdateBody, rewordUpdate, type UpdateDocument } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { MediaService } from '../../content';
import { CatalogueService } from '../../curriculum';
import { DirectoryService } from '../../identity';
import { DRAFT_CHANGED, mayDiscard, mayPublish, mayReword, maySendBack, mayWithdraw } from '../domain/lifecycle';
import type { StoredUpdate } from '../domain/model';
import { placesOf } from '../domain/places';
import { standingOf } from '../domain/reading';
import { toArticle, toSummary, unseenOf } from '../domain/view';
import { ARTICLES, type Articles, type Outcome } from '../repository/articles';
import { UPDATE_DOCTORS, type UpdateDoctors } from '../repository/doctors';
import { FINDS, type Finds } from '../repository/finds';
import { SHIPPED, type ShippedUpdates } from '../repository/shipped';
import { UpdatesCheckingService } from './checking.service';
import { hashUpdate } from './hash';
import { UpdatesReadingService } from './reading.service';

const ORIGINALS_WAIT_MS = 6_000;
const LISTED = 100;
const DAYS_LISTED = 12;
const NAME_FIRST = 'An update names the doctor who checked it: set your name first (Me, or PATCH /v1/me).';

/** Admin: the sign-off that lets an update out, and everything around it (ADR-0038 §4). Nothing here publishes by itself. */
@Injectable()
export class UpdatesReviewService implements OnApplicationShutdown {
  private readonly reading2 = new Set<Promise<void>>();

  constructor(
    @Inject(ARTICLES) private readonly articles: Articles,
    @Inject(FINDS) private readonly finds: Finds,
    @Inject(UPDATE_DOCTORS) private readonly doctors: UpdateDoctors,
    @Inject(UpdatesCheckingService) private readonly checking: UpdatesCheckingService,
    @Inject(UpdatesReadingService) private readonly reading: UpdatesReadingService,
    @Inject(DirectoryService) private readonly directory: DirectoryService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(MediaService) private readonly media: MediaService,
    @Inject(SHIPPED) private readonly shipped: ShippedUpdates,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async list(now = new Date()): Promise<AdminUpdateList> {
    const [updates, waiting, days] = await Promise.all([this.articles.list(LISTED), this.doctors.waiting(LISTED), this.finds.days(DAYS_LISTED)]);
    return { updates: updates.map((u) => toSummary(u, now)), questionsWaiting: waiting.length, engine: { on: this.env.UPDATES_ENGINE_ENABLED, days } };
  }

  async detail(id: string): Promise<AdminUpdateDetail> {
    const u = await this.articles.byId(id);
    if (!u || (!u.draft && !u.live)) throw new AppError('NOT_FOUND', 'That update was not found.');
    return this.view(u);
  }

  /** Keeps an update a person wrote as the draft, checks its quotes now, and has the second reader read it after the answer. */
  async draft(document: UpdateDocument, actorId: string, now = new Date()): Promise<AdminUpdateDetail> {
    await this.refuse(document);
    const originals = await this.checking.open(document);
    const u = (await this.articles.saveDraft({ document, hash: hashUpdate(document), claims: this.checking.first(document, originals), reading: 'running', origin: 'hand', findId: null, actorId }, now))!;
    log.info('UPDATE_DRAFTED', `update ${u.slug}`, { origin: 'hand', opened: originals.size });
    this.readAgain(u.id, u.draft!.hash, document, originals);
    return this.view(u);
  }

  /**
   * The updates that came with this build and were never here before wait as drafts for a doctor. One that was here,
   * whatever became of it (discarded, sent back, edited, withdrawn), is left alone, but for two: one that still waits as an
   * earlier build brought it, untouched, gives way to this build's; and one signed off just as a build brought it gets
   * this build's as a correction that waits for its own sign-off, the live one standing meanwhile. So does a correction
   * written for the very version that is live, whoever wrote that. Returns how many came.
   */
  async loadShipped(now = new Date()): Promise<number> {
    let came = 0;
    for (const document of await this.shipped.all()) {
      const hash = hashUpdate(document);
      const was = await this.articles.bySlug(document.slug);
      if (was && !(await this.standsAsShipped(was, hash))) {
        if ((was.draft ?? was.live)?.hash !== hash) log.info('UPDATE_SHIPPED_LEFT', `update ${was.slug}: a doctor has acted on it, or this version was here before`, { origin: was.origin });
        continue;
      }
      if (await this.bring(document, hash, was, now)) came++;
    }
    for (const c of await this.shipped.corrections()) {
      const was = await this.articles.bySlug(c.slug);
      // Over the very version it was written for. A draft that waits stands, unless a build brought that too (sent back or not).
      if (!was?.live || was.live.hash !== c.corrects || was.withdrawn) continue;
      if (was.draft && !(await this.articles.cameShipped(was.id, was.draft.hash))) {
        log.info('UPDATE_SHIPPED_LEFT', `update ${c.slug}: a draft waits, so its correction does not come`, { origin: was.origin });
        continue;
      }
      const document = correctUpdate(was.live.document, c);
      if (!document) log.error('UPDATE_SHIPPED_REFUSED', 'the correction does not fit the live update', { slug: c.slug });
      else if (!(await this.articles.wasDraft(was.id, hashUpdate(document))) && (await this.bring(document, hashUpdate(document), was, now))) came++;
    }
    return came;
  }

  /** Keeps what a build brought as a draft, unless a doctor acted meanwhile. */
  private async bring(document: UpdateDocument, hash: string, was: StoredUpdate | null, now: Date): Promise<boolean> {
    try {
      await this.refuse(document);
    } catch (e) {
      if (!(e instanceof AppError)) throw e;
      // One this server cannot hold (a picture it lacks) must not keep the others, or the engine, waiting.
      log.error('UPDATE_SHIPPED_REFUSED', e.message, { slug: document.slug });
      return false;
    }
    const originals = await this.checking.open(document);
    const draft = { document, hash, claims: this.checking.first(document, originals), reading: 'running' as const, origin: 'hand' as const, findId: null, actorId: null };
    const u = await this.articles.saveDraft(draft, now, was ? { hash: was.draft?.hash ?? null, sentBackFor: was.draft?.sentBackFor ?? null, shipped: { liveHash: was.live?.hash ?? null } } : null);
    if (!u) return false; // another server was first
    log.info('UPDATE_DRAFTED', `update ${u.slug}`, { origin: 'hand', shipped: true, opened: originals.size });
    this.readAgain(u.id, draft.hash, document, originals);
    return true;
  }

  /** Its newest version, waiting or live, is one a build brought and no doctor changed, and this one was never here (not even to be discarded). */
  private async standsAsShipped(u: StoredUpdate, hash: string): Promise<boolean> {
    const newest = u.draft ?? u.live;
    if (!newest || u.draft?.sentBackFor || u.withdrawn) return false;
    return (await this.articles.cameShipped(u.id, newest.hash)) && !(await this.articles.wasDraft(u.id, hash));
  }

  async discard(id: string, hash: string, actorId: string, now = new Date()): Promise<{ id: string }> {
    const res = await this.articles.discard(id, (u) => mayDiscard(u, hash), actorId, now);
    this.settled(res);
    if (res.kind === 'done') log.info('UPDATE_DISCARDED', 'a draft was discarded', { id });
    return { id };
  }

  async publish(id: string, body: PublishUpdateBody, actorId: string, now = new Date()): Promise<AdminUpdateDetail> {
    const checkedBy = await this.directory.publicName(actorId);
    if (!checkedBy) throw new AppError('VALIDATION_FAILED', NAME_FIRST, [{ path: 'reviewer', message: NAME_FIRST }]);
    const was = await this.articles.byId(id);
    // A picture or a specialty may have gone since the draft was kept.
    if (was?.draft) await this.refuse(was.draft.document);
    // An app from before this was asked would leave doctors untold.
    if (was?.draft && was.live && body.correction === undefined) throw new AppError('VALIDATION_FAILED', 'Doctors have read an older version. Close SkillRx and open it again: it then asks whether that one was wrong.');
    const res = await this.articles.publish(id, (u) => mayPublish(u, body.hash, body.seen, now), { actorId, checkedBy, seen: body.seen, correction: was?.live ? (body.correction ?? null) : null }, now);
    const u = this.settled(res);
    if (res.kind === 'done') log.info('UPDATE_PUBLISHED', `update ${u.slug}`, { version: u.live!.version, checkedBy, signerId: actorId, seen: body.seen.length, corrects: !!body.correction });
    return this.view(u);
  }

  /** The reviewing doctor's own words in the draft (ADR-0043): it is a new draft, checked from the start, still the engine's to write again if it is sent back. */
  async reword(id: string, body: RewordUpdateBody, actorId: string, now = new Date()): Promise<AdminUpdateDetail> {
    const was = await this.articles.byId(id);
    const verdict = mayReword(was, body.hash);
    if (verdict.kind === 'no') throw new AppError(verdict.refusal.code, verdict.refusal.message);
    const res = rewordUpdate(was!.draft!.document, body.changes);
    if (!res.ok) throw new AppError('VALIDATION_FAILED', res.why);
    const { document } = res;
    const hash = hashUpdate(document);
    if (hash === body.hash) return this.view(was!);
    const find = was!.findId ? await this.finds.byId(was!.findId) : null;
    const known = new Map(find?.text ? [[find.textUrl ?? find.url, find.text]] : []);
    // The doctor waits a little for the first check; an original slower than that is read by the second reading, before which nothing is signed off.
    const opening = this.checking.open(document, known);
    const originals = await Promise.race([opening, sleep(ORIGINALS_WAIT_MS, known, { ref: false })]);
    const u = await this.articles.saveDraft({ document, hash, claims: this.checking.first(document, originals), reading: 'running', origin: was!.origin, findId: was!.findId, actorId }, now, { hash: body.hash, sentBackFor: null });
    if (!u) throw new AppError('CONFLICT', DRAFT_CHANGED);
    log.info('UPDATE_REWORDED', `update ${u.slug}`, { places: body.changes.length });
    this.readAgain(u.id, hash, document, opening);
    return this.view(u);
  }

  async sendBack(id: string, hash: string, reason: string, actorId: string, now = new Date()): Promise<AdminUpdateDetail> {
    const u = this.settled(await this.articles.sendBack(id, (x) => maySendBack(x, hash, reason), reason, actorId, now));
    log.info('UPDATE_SENT_BACK', `update ${u.slug}`, { origin: u.origin });
    return this.view(u);
  }

  async withdraw(id: string, reason: string, actorId: string, now = new Date()): Promise<AdminUpdateDetail> {
    const u = this.settled(await this.articles.withdraw(id, mayWithdraw, reason, actorId, now));
    log.warn('UPDATE_WITHDRAWN', `update ${u.slug}`, { reason });
    return this.view(u);
  }

  /** Waits for the second readings under way (tests, and a shutdown). */
  async idle(): Promise<void> {
    await Promise.all([...this.reading2]);
  }

  async onApplicationShutdown(): Promise<void> {
    await this.idle();
  }

  private readAgain(id: string, hash: string, document: UpdateDocument, opened: ReadonlyMap<string, string> | Promise<ReadonlyMap<string, string>>): void {
    const run: Promise<void> = Promise.resolve(opened)
      .then(async (originals) => {
        const claims = await this.checking.second(document, originals);
        await this.articles.recheck(id, hash, claims ? 'done' : 'missing', claims ?? this.checking.first(document, originals));
        if (!claims) log.warn('UPDATE_SECOND_READING_MISSING', 'a draft waits without its second reading', { id });
      })
      // Left as running: after a few minutes it counts as missing (domain/reading).
      .catch((e: unknown) => log.error('UPDATE_CHECK_FAILED', e instanceof Error ? e.name : 'unknown', { id }))
      .finally(() => this.reading2.delete(run));
    this.reading2.add(run);
  }

  private settled(o: Outcome): StoredUpdate {
    if (o.kind === 'no') throw new AppError(o.refusal.code, o.refusal.message);
    return o.update;
  }

  /** Every specialty is one we have, and every picture is held in the library at its size. */
  private async refuse(d: UpdateDocument): Promise<void> {
    const issues = d.specialties.flatMap((s, i) => (this.catalogue.specialty(s) ? [] : [{ path: `specialties.${i}`, message: `there is no specialty "${s}"` }]));
    const pictures = d.blocks.flatMap((b, i) => (b.type === 'picture' ? [{ b, i }] : []));
    if (pictures.length) {
      const held = new Map((await this.media.heldPictures(pictures.map((p) => p.b.asset.sha256))).map((h) => [h.sha256, h]));
      for (const { b, i } of pictures) {
        const h = held.get(b.asset.sha256);
        if (!h || h.width !== b.asset.width || h.height !== b.asset.height) issues.push({ path: `blocks.${i}.asset`, message: 'this picture is not in the media library at this size' });
      }
    }
    if (issues.length) throw new AppError('VALIDATION_FAILED', issues.map((x) => `${x.path}: ${x.message}`).join('; '), issues);
  }

  private async view(u: StoredUpdate): Promise<AdminUpdateDetail> {
    const now = new Date();
    if (!u.draft) return { ...toSummary(u, now), review: null };
    const d = u.draft.document;
    const titles = await this.reading.titles(d.notes.map((n) => n.slug));
    // As doctors will see it, but for the one line only a sign-off can fill.
    const article = toArticle({ document: d, version: (u.live?.version ?? 0) + 1, publishedAt: u.live?.publishedAt ?? u.draft.at, checkedAt: u.draft.at, checkedBy: '', corrections: u.live?.corrections ?? [], saved: false, titles, questions: [], next: null });
    const { reading, claims } = standingOf(u.draft, now);
    return { ...toSummary(u, now), review: { hash: u.draft.hash, article, claims, secondReading: reading, unseen: unseenOf(d, titles), places: placesOf(d, claims) } };
  }
}
