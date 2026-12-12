import { Inject, Injectable } from '@nestjs/common';
import type { SearchIndexStatus, SearchReindexResponse } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { SEARCH_INDEX, type SearchIndex } from '../repository/search-index';
import { TOPICS, type Topics } from '../repository/topics';
import { SearchIndexer } from './search-indexer.service';

/** Admin: the search index's state, and a reindex that drops vectors so the indexer embeds them again. */
@Injectable()
export class SearchIndexService {
  constructor(
    @Inject(SEARCH_INDEX) private readonly index: SearchIndex,
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(SearchIndexer) private readonly indexer: SearchIndexer,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async status(): Promise<SearchIndexStatus> {
    return { model: this.env.GEMINI_EMBED_MODEL, ...(await this.index.status(this.env.GEMINI_EMBED_MODEL)) };
  }

  async reindex(topic: string | undefined): Promise<SearchReindexResponse> {
    if (topic && !(await this.topics.live(topic))) throw new AppError('NOT_FOUND', `No live topic "${topic}".`);
    const reset = await this.index.reset(topic ?? null);
    log.info('SEARCH_REINDEX', 'search vectors dropped for re-embedding', { topic: topic ?? 'all', reset });
    this.indexer.nudge();
    return { reset, status: await this.status() };
  }
}
