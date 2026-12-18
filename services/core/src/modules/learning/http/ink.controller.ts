import { Body, Controller, Get, Headers, HttpCode, Inject, Param, Post, Put, Res, UseGuards } from '@nestjs/common';
import { type InkChangeResponse, InkResponse, InkStroke, type InkSummaryResponse, type InkSyncResponse, routes } from '@skillrx/contracts';
import { z } from 'zod';
import type { FastifyReply } from 'fastify';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { InkService } from '../service/ink.service';

const r = routes.ink;
/** The list as served: the strict stroke, not the lenient one older apps read with (L7). */
const Served = InkResponse.extend({ strokes: z.array(InkStroke) });

/** A doctor's handwriting on a note (R1-24b): the list (with its ETag), the counts for My marks, one change, and a queue of them. Meters nothing. */
@Controller()
@UseGuards(AuthGuard)
export class InkController {
  constructor(@Inject(InkService) private readonly ink: InkService) {}

  /**
   * `ETag` with `Cache-Control: private, no-cache`; 304 and no body when the app's copy is current (weak comparison).
   * Parsed strictly: a stroke this server built that breaks the contract is a 500 here, not a stroke silently dropped.
   */
  @Get(r.list.path)
  async list(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Headers('if-none-match') seen: string | undefined, @Res({ passthrough: true }) reply: FastifyReply): Promise<InkResponse | undefined> {
    const { etag, body } = await this.ink.list(doctorId, parseParams(r.list.params, params).slug, seen);
    reply.header('etag', etag).header('cache-control', 'private, no-cache');
    if (!body) {
      reply.code(304);
      return undefined;
    }
    return Served.parse(body);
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

  /** Changes queued offline, in order; each answered as its own PUT would be (200, with an error in place where one was refused). */
  @Post(r.sync.path)
  @HttpCode(200)
  async sync(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<InkSyncResponse> {
    return r.sync.response.parse(await this.ink.sync(doctorId, parseBody(r.sync.body, body)));
  }
}
