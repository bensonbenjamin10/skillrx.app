import { Inject, Injectable } from '@nestjs/common';
import type { ClaimCheck } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import { TopicMapService } from '../../content';
import { CatalogueService } from '../../curriculum';
import type { StoredFind, StoredUpdate } from '../domain/model';
import { ARTICLES, type Articles } from '../repository/articles';
import { FINDS, type Finds } from '../repository/finds';
import { UpdatesCheckingService } from './checking.service';
import { hashUpdate } from './hash';
import { ORIGINALS, type Originals } from './ports';
import { UpdatesTouchUpService } from './touch-up.service';
import { type Reader, UpdatesWriterService } from './writer.service';

/** A run that ends early for a reason an admin can read. */
export class Stopped extends Error {}
/** Before each piece of slow work: throws `Stopped` when the run is no longer this one's. */
export type Hold = () => Promise<void>;
/** `unread`: its publisher did not give it to us. `silent`: the model could not be asked. Both are settled as failed; `left`: nothing came of it. */
export type Drafted = 'written' | 'left' | 'unread' | 'silent';
export interface NoteTitle {
  slug: string;
  title: string;
}

/** A run says it is still at work this often, whatever it waits for. */
const BEAT_MS = 60_000;
/** One not heard from for this long was cut off (a deploy, a crash): it is taken over. */
export const STALE_MS = 5 * BEAT_MS;

/** Holds a run while `work` goes on. A beat that fails is not the end: the next may pass, and `hold` stops a run that is gone. */
export async function beating<T>(hold: Hold, work: () => Promise<T>): Promise<T> {
  const beat = setInterval(() => void hold().catch(() => undefined), BEAT_MS);
  beat.unref();
  try {
    return await work();
  } finally {
    clearInterval(beat);
  }
}

/** One document into one draft: read, written, checked and kept (ADR-0038 §3). The morning's run and the catch-up share it. */
@Injectable()
export class UpdatesDraftingService {
  constructor(
    @Inject(FINDS) private readonly finds: Finds,
    @Inject(ARTICLES) private readonly articles: Articles,
    @Inject(ORIGINALS) private readonly originals: Originals,
    @Inject(UpdatesWriterService) private readonly writer: UpdatesWriterService,
    @Inject(UpdatesCheckingService) private readonly checking: UpdatesCheckingService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(TopicMapService) private readonly topics: TopicMapService,
    @Inject(UpdatesTouchUpService) private readonly touching: UpdatesTouchUpService,
  ) {}

  /** The specialty's live notes, for an update to point to. */
  async notes(specialtyId: string): Promise<NoteTitle[]> {
    return (await this.topics.liveMaps(specialtyId)).flatMap((m) => m.chapters).flatMap((c) => c.topics.map((t) => ({ slug: t.slug, title: t.title })));
  }

  /** `write`, but one document's fault is not the run's: it counts as failed, and the next is written. */
  async tryWrite(hold: Hold, find: StoredFind, notes: readonly NoteTitle[], now: Date): Promise<Drafted> {
    try {
      return await this.write(hold, find, notes, null, now);
    } catch (e) {
      if (e instanceof Stopped) throw e;
      log.error('UPDATE_NOT_WRITTEN', e instanceof Error ? e.name : 'unknown', { kind: 'fault', findId: find.id });
      await this.finds.settle(find.id, { state: 'failed', why: 'Something went wrong on our side' });
      return 'left';
    }
  }

  async write(hold: Hold, find: StoredFind, notes: readonly NoteTitle[], again: StoredUpdate | null, now: Date): Promise<Drafted> {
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
        await hold();
        return unsure((await this.checking.second(d, known)) ?? this.checking.first(d, known)).map((c) => `"${c.text}": ${c.why}`);
      },
      unproven: (d) => unsure(this.checking.first(d, known)).length,
    };
    const res = await this.writer.write({ find, subject: this.catalogue.subject(find.specialtyId), notes, original, sentBack: again?.draft ? { reason: again.draft.sentBackFor!, draft: again.draft.document } : null }, again?.slug ?? null, reader);
    if (res.kind !== 'written') {
      log.warn('UPDATE_NOT_WRITTEN', res.why.slice(0, 300), { kind: res.kind, source: find.sourceName, findId: find.id });
      await this.finds.settle(find.id, { state: again ? 'written' : res.kind === 'failed' ? 'failed' : 'skipped', why: res.why, text: original });
      return res.kind === 'failed' && res.silent ? 'silent' : 'left';
    }
    await hold();
    const second = await this.checking.second(res.document, known);
    await hold();
    const { document, claims, tried } = second ? await this.touching.touchUp({ document: res.document, claims: second }, known) : { document: res.document, claims: this.checking.first(res.document, known), tried: false };
    await hold();
    // A doctor may have acted while it was being written (discarded it, sent it back for something else, or saved one by
    // this name): theirs stands, decided under the row's lock.
    const over = again?.draft ? { hash: again.draft.hash, sentBackFor: again.draft.sentBackFor! } : null;
    const u = await this.articles.saveDraft({ document, hash: hashUpdate(document), claims, reading: second ? 'done' : 'missing', origin: 'engine', findId: find.id, actorId: null, tidied: tried }, now, over);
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
