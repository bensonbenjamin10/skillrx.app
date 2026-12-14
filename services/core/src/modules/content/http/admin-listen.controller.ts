import { Body, Controller, Get, HttpCode, Inject, Param, Post, Query, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AdminGuard } from '../../identity';
import { ListenScriptService } from '../service/listen-script.service';
import { ListenService } from '../service/listen.service';

const r = routes.listen;

/**
 * Admin: Listen mode (R1-25). What it will say for a live note (P1, `listen_script`, read only); how far its recordings
 * are, per note and voice (P2a, `listen_status`); and recording a note's failed rows again, or all of them
 * (`record_listen`).
 */
@Controller()
@UseGuards(AdminGuard)
export class AdminListenController {
  constructor(
    @Inject(ListenScriptService) private readonly listen: ListenScriptService,
    @Inject(ListenService) private readonly recordings: ListenService,
  ) {}

  @Get(r.script.path)
  async script(@Param() params: unknown, @Query() query: unknown) {
    const { slug } = parseParams(r.script.params, params);
    return r.script.response.parse(await this.listen.script(slug, parseBody(r.script.query, query ?? {}).segment));
  }

  @Get(r.status.path)
  async status(@Query() query: unknown) {
    return r.status.response.parse(await this.recordings.status(parseBody(r.status.query, query ?? {}).topic));
  }

  @Post(r.record.path)
  @HttpCode(200)
  async record(@Param() params: unknown, @Body() body: unknown) {
    const { slug } = parseParams(r.record.params, params);
    return r.record.response.parse(await this.recordings.record(slug, parseBody(r.record.body, body ?? {})));
  }
}
