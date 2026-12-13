import { Body, Controller, Delete, Get, Inject, Param, Put, UseGuards } from '@nestjs/common';
import { type HighlightsRemovedResponse, type HighlightsResponse, type KeepHighlightsResponse, routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { HighlightsService } from '../service/highlights.service';

const r = routes.highlights;

/** A doctor's own highlights in a note (R1-51): list, keep several in one call, undo that call, remove one. Meters nothing. */
@Controller()
@UseGuards(AuthGuard)
export class HighlightsController {
  constructor(@Inject(HighlightsService) private readonly highlights: HighlightsService) {}

  @Get(r.list.path)
  async list(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<HighlightsResponse> {
    return r.list.response.parse(await this.highlights.list(doctorId, parseParams(r.list.params, params).slug));
  }

  @Put(r.keep.path)
  async keep(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<KeepHighlightsResponse> {
    const { batchId } = parseParams(r.keep.params, params);
    return r.keep.response.parse(await this.highlights.keep(doctorId, batchId, parseBody(r.keep.body, body)));
  }

  @Delete(r.undo.path)
  async undo(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<HighlightsRemovedResponse> {
    return r.undo.response.parse(await this.highlights.undo(doctorId, parseParams(r.undo.params, params).batchId));
  }

  @Delete(r.remove.path)
  async remove(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<HighlightsRemovedResponse> {
    return r.remove.response.parse(await this.highlights.remove(doctorId, parseParams(r.remove.params, params).id));
  }
}
