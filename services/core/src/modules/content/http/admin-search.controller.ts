import { Body, Controller, Get, HttpCode, Inject, Post, Query, UseGuards } from '@nestjs/common';
import { routes, SearchIndexQuery } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AdminGuard, CurrentDoctor } from '../../identity';
import { SearchIndexService } from '../service/search-index.service';
import { SearchProbeService } from '../service/search-probe.service';

const r = routes.search;

/** Admin: the search index (ADR-0014). The connector's `check_search_index`, `reindex_search` and `probe_search`. */
@Controller()
@UseGuards(AdminGuard)
export class AdminSearchController {
  constructor(
    @Inject(SearchIndexService) private readonly search: SearchIndexService,
    @Inject(SearchProbeService) private readonly probes: SearchProbeService,
  ) {}

  @Get(r.indexStatus.path)
  async status(@Query() query: unknown) {
    return r.indexStatus.response.parse(await this.search.status(parseBody(SearchIndexQuery, query ?? {}).topic));
  }

  @Post(r.reindex.path)
  @HttpCode(200)
  async reindex(@Body() body: unknown) {
    const b = parseBody(r.reindex.body, body);
    return r.reindex.response.parse(await this.search.reindex(b.topic, b.mode));
  }

  @Post(r.probe.path)
  @HttpCode(200)
  async probe(@CurrentDoctor() adminId: string, @Body() body: unknown) {
    return r.probe.response.parse(await this.probes.probe(adminId, parseBody(r.probe.body, body)));
  }
}
