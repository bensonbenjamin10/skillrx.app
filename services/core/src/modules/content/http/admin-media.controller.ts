import { Body, Controller, Get, Inject, Param, Put, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AdminGuard, CurrentDoctor } from '../../identity';
import { MediaService } from '../service/media.service';
import { actorOf } from './actor';

const r = routes.media;

/** Admin: the media library (ADR-0008 §4). Imports pictures; lists and shows entries. */
@Controller()
@UseGuards(AdminGuard)
export class AdminMediaController {
  constructor(@Inject(MediaService) private readonly media: MediaService) {}

  @Put(r.importImage.path)
  async importImage(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.importImage.params, params);
    return r.importImage.response.parse(await this.media.importImage(p.id, parseBody(r.importImage.body, body), actorOf(doctorId)));
  }

  @Get(r.list.path)
  async list() {
    return r.list.response.parse({ media: await this.media.list() });
  }

  @Get(r.get.path)
  async get(@Param() params: unknown) {
    return r.get.response.parse(await this.media.get(parseParams(r.get.params, params).id));
  }
}
