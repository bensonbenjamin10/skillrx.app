import { Inject, Injectable } from '@nestjs/common';
import { log } from '../../../platform/log';
import type { LiveVersion } from '../domain/model';
import { type IndexedPart, indexed, type OriginalPart, originalParts } from '../domain/original';
import { quotedFrom, UpdatesCheckingService } from './checking.service';

/** A doctor waits for an answer: an original slower than this is left out of it, and is there for the next question. */
const WAIT_MS = 2_500;
/** When one could not be opened, they are tried again after this. */
const RETRY_MS = 10 * 60_000;
/** Originals kept in memory: a long guideline is a few hundred KiB of words. */
const KEPT = 20;

/**
 * The original documents behind a live update, for Rx to answer from (ADR-0039). Only the addresses its signed-off
 * claims name are opened, and once for each version, however many doctors ask.
 */
@Injectable()
export class UpdatesOriginalService {
  private readonly open = new Map<string, Promise<IndexedPart[]>>();

  constructor(@Inject(UpdatesCheckingService) private readonly checking: UpdatesCheckingService) {}

  /** A doctor opened the update: its originals are read now, so they are there when a question comes. */
  warm(live: LiveVersion): void {
    void this.partsOf(live);
  }

  async partsFor(live: LiveVersion, question: string): Promise<OriginalPart[]> {
    let timer: NodeJS.Timeout | undefined;
    const late = new Promise<IndexedPart[]>((resolve) => {
      timer = setTimeout(() => resolve([]), WAIT_MS);
    });
    try {
      return originalParts(await Promise.race([this.partsOf(live), late]), question);
    } finally {
      clearTimeout(timer);
    }
  }

  private partsOf(live: LiveVersion): Promise<IndexedPart[]> {
    const had = this.open.get(live.hash);
    if (had) return had;
    const opened = this.checking.open(live.document).then(
      (m) => ({ parts: indexed([...m.values()]), whole: m.size === quotedFrom(live.document).length }),
      (e: unknown) => {
        log.warn('UPDATE_ORIGINAL_UNREAD', e instanceof Error ? e.name : 'unknown', { slug: live.document.slug });
        return { parts: [], whole: false };
      },
    );
    const texts = opened.then((o) => o.parts);
    this.open.set(live.hash, texts);
    void opened.then((o) => {
      if (!o.whole) setTimeout(() => this.open.get(live.hash) === texts && this.open.delete(live.hash), RETRY_MS).unref();
    });
    if (this.open.size > KEPT) this.open.delete(this.open.keys().next().value!);
    return texts;
  }
}
