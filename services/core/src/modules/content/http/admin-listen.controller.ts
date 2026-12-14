import { Controller, Get, Inject, Param, Query, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AdminGuard } from '../../identity';
import { ListenScriptService } from '../service/listen-script.service';

const r = routes.listen;

/** Admin: what Listen mode will say for a live note (R1-25 P1; the connector's `listen_script`). Read only. */
@Controller()
@UseGuards(AdminGuard)
export class AdminListenController {
  constructor(@Inject(ListenScriptService) private readonly listen: ListenScriptService) {}

  @Get(r.script.path)
  async script(@Param() params: unknown, @Query() query: unknown) {
    const { slug } = parseParams(r.script.params, params);
    return r.script.response.parse(await this.listen.script(slug, parseBody(r.script.query, query ?? {}).segment));
  }
}
