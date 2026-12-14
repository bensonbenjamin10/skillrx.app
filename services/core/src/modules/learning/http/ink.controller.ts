import { Body, Controller, Get, Headers, Inject, Param, Put, Res, UseGuards } from '@nestjs/common';
import { type InkChangeResponse, type InkResponse, type InkSummaryResponse, routes } from '@skillrx/contracts';
import type { FastifyReply } from 'fastify';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { InkService } from '../service/ink.service';

const r = routes.ink;

/** A doctor's handwriting on a note (R1-24b): the list (with its ETag), the counts for My marks, and one change. Meters nothing. */
@Controller()
@UseGuards(AuthGuard)
export class InkController {
  constructor(@Inject(InkService) private readonly ink: InkService) {}

  /** `ETag` with `Cache-Control: private, no-cache`; 304 and no body when the app's copy is current. */
  @Get(r.list.path)
  async list(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Headers('if-none-match') seen: string | undefined, @Res({ passthrough: true }) reply: FastifyReply): Promise<InkResponse | undefined> {
    const { etag, body } = await this.ink.list(doctorId, parseParams(r.list.params, params).slug);
    reply.header('etag', etag).header('cache-control', 'private, no-cache');
    if (seen && seen.split(',').some((t) => t.trim() === etag)) {
      reply.code(304);
      return undefined;
    }
    return r.list.response.parse(body);
  }

  @Get(r.summary.path)
  async summary(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<InkSummaryResponse> {
    return r.summary.response.parse(await this.ink.summary(doctorId, parseParams(r.summary.params, params).slug));
  }

  @Put(r.change.path)
  async change(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<InkChangeResponse> {
    const { changeId } = parseParams(r.change.params, params);
    return r.change.response.parse(await this.ink.change(doctorId, changeId, parseBody(r.change.body, body)));
  }
}
