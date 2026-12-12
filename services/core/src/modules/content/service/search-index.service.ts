import { Inject, Injectable } from '@nestjs/common';
import type { SearchIndexStatus, SearchReindexMode, SearchReindexResponse } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { SEARCH_INDEX, type SearchIndex } from '../repository/search-index';
import { TOPICS, type Topics } from '../repository/topics';
import { SearchIndexer } from './search-indexer.service';

/** Admin: the search index's state, and a reindex: retry refused passages (keeps vectors) or drop vectors to re-embed. */
@Injectable()
export class SearchIndexService {
  constructor(
    @Inject(SEARCH_INDEX) private readonly index: SearchIndex,
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(SearchIndexer) private readonly indexer: SearchIndexer,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async status(topic?: string): Promise<SearchIndexStatus> {
    if (topic) await this.mustBeLive(topic);
    return { model: this.env.GEMINI_EMBED_MODEL, ...(await this.index.status(this.env.GEMINI_EMBED_MODEL, topic ?? null)) };
  }

  async reindex(topic: string | undefined, mode: SearchReindexMode): Promise<SearchReindexResponse> {
    if (topic) await this.mustBeLive(topic);
    const reset = mode === 'all' ? await this.index.dropVectors(topic ?? null) : await this.index.retryRefused(topic ?? null);
    log.info('SEARCH_REINDEX', mode === 'all' ? 'search vectors dropped for re-embedding' : 'refused passages retried', { topic: topic ?? 'all', mode, reset });
    this.indexer.nudge();
    return { reset, status: await this.status(topic) };
  }

  private async mustBeLive(topic: string): Promise<void> {
    if (!(await this.topics.live(topic))) throw new AppError('NOT_FOUND', `No live topic "${topic}".`);
  }
}
