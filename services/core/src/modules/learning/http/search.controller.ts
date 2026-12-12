import { Body, Controller, HttpCode, Inject, Post, UseGuards } from '@nestjs/common';
import { routes, type SearchQuickResponse, type SearchResponse } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { SearchService } from '../service/search.service';

const r = routes.search;

/** Search (R1-23): the quick pass while typing and the deep pass. Reads only, meters nothing. */
@Controller()
@UseGuards(AuthGuard)
export class SearchController {
  constructor(@Inject(SearchService) private readonly search: SearchService) {}

  @Post(r.quick.path)
  @HttpCode(200)
  async quick(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<SearchQuickResponse> {
    return r.quick.response.parse(await this.search.quick(doctorId, parseBody(r.quick.body, body).q));
  }

  @Post(r.search.path)
  @HttpCode(200)
  async deep(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<SearchResponse> {
    return r.search.response.parse(await this.search.search(doctorId, parseBody(r.search.body, body)));
  }
}
