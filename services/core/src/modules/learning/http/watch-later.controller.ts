import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Post, Put, UseGuards } from '@nestjs/common';
import {
  routes,
  type AddWatchLaterResponse,
  type UndoWatchLaterResponse,
  type WatchLaterItemResponse,
  type WatchLaterListResponse,
  type WatchLaterRemovedResponse,
} from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { WatchLaterService } from '../service/watch-later.service';

const r = routes.watchLater;

/** Watch later (R1-25 P6): a doctor's videos and lessons to come back to, per note. List, add, Undo an add, mark watched, remove. Meters nothing. */
@Controller()
@UseGuards(AuthGuard)
export class WatchLaterController {
  constructor(@Inject(WatchLaterService) private readonly watch: WatchLaterService) {}

  @Get(r.list.path)
  async list(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<WatchLaterListResponse> {
    return r.list.response.parse(await this.watch.list(doctorId, parseParams(r.list.params, params).slug));
  }

  @Put(r.add.path)
  async add(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<AddWatchLaterResponse> {
    const { slug, blockId } = parseParams(r.add.params, params);
    return r.add.response.parse(await this.watch.add(doctorId, slug, blockId, parseBody(r.add.body, body)));
  }

  @Post(r.undo.path)
  @HttpCode(200)
  async undo(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<UndoWatchLaterResponse> {
    const { slug, blockId } = parseParams(r.undo.params, params);
    return r.undo.response.parse(await this.watch.undo(doctorId, slug, blockId, parseBody(r.undo.body, body).id));
  }

  @Post(r.watched.path)
  @HttpCode(200)
  async watched(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<WatchLaterItemResponse> {
    const { slug, blockId } = parseParams(r.watched.params, params);
    return r.watched.response.parse(await this.watch.watched(doctorId, slug, blockId));
  }

  @Delete(r.remove.path)
  async remove(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<WatchLaterRemovedResponse> {
    const { slug, blockId } = parseParams(r.remove.params, params);
    return r.remove.response.parse(await this.watch.remove(doctorId, slug, blockId));
  }
}
