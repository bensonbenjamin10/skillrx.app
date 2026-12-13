import { Body, Controller, Delete, Get, Inject, Param, Patch, Put, UseGuards } from '@nestjs/common';
import { routes, type SavedItemResponse, type SavedListResponse, type SavedRemovedResponse } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { SavedService } from '../service/saved.service';

const r = routes.saved;

/** Saved (R1-22): the doctor's saved sections and questions. Save, change the label or line, remove. Meters nothing. */
@Controller()
@UseGuards(AuthGuard)
export class SavedController {
  constructor(@Inject(SavedService) private readonly saved: SavedService) {}

  @Get(r.list.path)
  async list(@CurrentDoctor() doctorId: string): Promise<SavedListResponse> {
    return r.list.response.parse(await this.saved.list(doctorId));
  }

  @Put(r.save.path)
  async save(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<SavedItemResponse> {
    const { id } = parseParams(r.save.params, params);
    return r.save.response.parse(await this.saved.save(doctorId, id, parseBody(r.save.body, body)));
  }

  @Patch(r.change.path)
  async change(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<SavedItemResponse> {
    const { id } = parseParams(r.change.params, params);
    return r.change.response.parse(await this.saved.change(doctorId, id, parseBody(r.change.body, body)));
  }

  @Delete(r.remove.path)
  async remove(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<SavedRemovedResponse> {
    return r.remove.response.parse(await this.saved.remove(doctorId, parseParams(r.remove.params, params).id));
  }
}
