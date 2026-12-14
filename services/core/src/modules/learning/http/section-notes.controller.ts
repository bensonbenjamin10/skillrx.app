import { Body, Controller, Get, Inject, Param, Put, UseGuards } from '@nestjs/common';
import { routes, type SectionNoteResponse, type SectionNotesResponse } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { SectionNotesService } from '../service/section-notes.service';

const r = routes.notes;

/** A doctor's typed notes on a note's sections (R1-24c): the list, and one note created, edited, deleted or restored. Meters nothing. */
@Controller()
@UseGuards(AuthGuard)
export class SectionNotesController {
  constructor(@Inject(SectionNotesService) private readonly notes: SectionNotesService) {}

  @Get(r.list.path)
  async list(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<SectionNotesResponse> {
    return r.list.response.parse(await this.notes.list(doctorId, parseParams(r.list.params, params).slug));
  }

  @Put(r.put.path)
  async put(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<SectionNoteResponse> {
    const { id } = parseParams(r.put.params, params);
    return r.put.response.parse(await this.notes.put(doctorId, id, parseBody(r.put.body, body)));
  }
}
