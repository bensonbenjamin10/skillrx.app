import { Body, Controller, Delete, HttpCode, Inject, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { routes, type SavedLabelResponse, type SavedRemovedResponse } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { SavedLabelsService } from '../service/saved-labels.service';

const r = routes.saved;

/** A doctor's own labels for what they save (R1-22): make, rename or recolour, delete, undo the delete. */
@Controller()
@UseGuards(AuthGuard)
export class SavedLabelsController {
  constructor(@Inject(SavedLabelsService) private readonly labels: SavedLabelsService) {}

  @Post(r.newLabel.path)
  @HttpCode(200)
  async create(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<SavedLabelResponse> {
    return r.newLabel.response.parse(await this.labels.create(doctorId, parseBody(r.newLabel.body, body)));
  }

  @Patch(r.changeLabel.path)
  async change(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<SavedLabelResponse> {
    const { id } = parseParams(r.changeLabel.params, params);
    return r.changeLabel.response.parse(await this.labels.change(doctorId, id, parseBody(r.changeLabel.body, body)));
  }

  @Delete(r.deleteLabel.path)
  async remove(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<SavedRemovedResponse> {
    return r.deleteLabel.response.parse(await this.labels.remove(doctorId, parseParams(r.deleteLabel.params, params).id));
  }

  @Post(r.restoreLabel.path)
  @HttpCode(200)
  async restore(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<SavedLabelResponse> {
    return r.restoreLabel.response.parse(await this.labels.restore(doctorId, parseParams(r.restoreLabel.params, params).id));
  }
}
