import { Body, Controller, Get, HttpCode, Inject, Post, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AdminGuard } from '../../identity';
import { SearchIndexService } from '../service/search-index.service';

const r = routes.search;

/** Admin: the search index (ADR-0014). The connector's `check_search_index` and `reindex_search`. */
@Controller()
@UseGuards(AdminGuard)
export class AdminSearchController {
  constructor(@Inject(SearchIndexService) private readonly search: SearchIndexService) {}

  @Get(r.indexStatus.path)
  async status() {
    return r.indexStatus.response.parse(await this.search.status());
  }

  @Post(r.reindex.path)
  @HttpCode(200)
  async reindex(@Body() body: unknown) {
    return r.reindex.response.parse(await this.search.reindex(parseBody(r.reindex.body, body).topic));
  }
}
