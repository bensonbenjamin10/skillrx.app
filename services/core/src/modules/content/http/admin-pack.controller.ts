import { Body, Controller, Get, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AdminGuard, CurrentDoctor } from '../../identity';
import { PackService } from '../service/pack.service';
import { actorOf } from './actor';

const r = routes.contentPack;

/** Admin: the notes this build ships from the repository, and loading one as a draft (R1-270, ADR-0037). */
@Controller()
@UseGuards(AdminGuard)
export class AdminPackController {
  constructor(@Inject(PackService) private readonly pack: PackService) {}

  @Get(r.list.path)
  async list() {
    return r.list.response.parse(await this.pack.list());
  }

  @Get(r.topic.path)
  async topic(@Param() params: unknown) {
    return r.topic.response.parse(await this.pack.detail(parseParams(r.topic.params, params).slug));
  }

  @Post(r.load.path)
  @HttpCode(200)
  async load(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.load.params, params);
    return r.load.response.parse(await this.pack.load(p.slug, parseBody(r.load.body, body), actorOf(doctorId)));
  }
}
