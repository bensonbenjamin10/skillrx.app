import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { log } from '../../../platform/log';
import { runWithTrace } from '../../../platform/trace';
import { CATALOGUE, type Catalogue } from '../repository/catalogue';

const START_AFTER_MS = 5_000;
const BATCH = 50;
/** A stop for a fill that keeps finding work (it never should): the next start carries on. */
const MAX_BATCHES = 400;

/**
 * Stores the summary of every note version written before the summary columns existed (R1-93), of any status: a
 * draft from before them that is signed off later goes live as it is, so drafts are filled too. Runs once after the
 * app is up, never in the way of a request and never holding up the start; one instance at a time (the repository's
 * lock), in batches. A version written since has its summary from the start, so once this has reported nothing left
 * on every environment, it and the derive-on-read in `Catalogue.toc` can go.
 */
@Injectable()
export class VersionSummaryFill implements OnApplicationBootstrap, OnApplicationShutdown {
  private timer: NodeJS.Timeout | null = null;
  private running: Promise<unknown> | null = null;

  constructor(@Inject(CATALOGUE) private readonly catalogue: Catalogue) {}

  onApplicationBootstrap(): void {
    this.timer = setTimeout(() => {
      this.timer = null;
      this.running = runWithTrace('version-summary-fill', () => this.run()).finally(() => (this.running = null));
    }, START_AFTER_MS);
    this.timer.unref();
  }

  /** Fills until none is left. Answers how many versions it stored; a failure is logged and ends this run. */
  async run(): Promise<number> {
    let filled = 0;
    try {
      for (let i = 0; i < MAX_BATCHES; i++) {
        const n = await this.catalogue.fillSummaries(BATCH);
        if (n === null) return filled; // another instance is at it
        filled += n;
        if (n < BATCH) break;
      }
      if (filled) log.info('CONTENT_VERSION_SUMMARY_FILLED', 'stored the summary of versions written before it was kept', { count: filled });
    } catch (e) {
      log.error('CONTENT_VERSION_SUMMARY_FILL_FAILED', e instanceof Error ? e.message : String(e), { count: filled });
    }
    return filled;
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    await this.running;
  }
}
