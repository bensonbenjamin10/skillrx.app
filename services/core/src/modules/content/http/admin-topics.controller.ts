import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Post, Put, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AdminGuard, CurrentDoctor } from '../../identity';
import { DraftsService } from '../service/drafts.service';
import { PublishingService } from '../service/publishing.service';
import { actorOf } from './actor';

const r = routes.content;

/** Admin: a topic's draft, its sign-off and publish, and withdrawal. Every write is audited and safe to retry. */
@Controller()
@UseGuards(AdminGuard)
export class AdminTopicsController {
  constructor(
    @Inject(DraftsService) private readonly drafts: DraftsService,
    @Inject(PublishingService) private readonly publishing: PublishingService,
  ) {}

  @Post(r.validate.path)
  @HttpCode(200)
  async validate(@Body() body: unknown) {
    return r.validate.response.parse(await this.drafts.validate(body));
  }

  @Post(r.importDraft.path)
  @HttpCode(200)
  async importDraft(@CurrentDoctor() doctorId: string, @Body() body: unknown) {
    return r.importDraft.response.parse(await this.drafts.importDraft(parseBody(r.importDraft.body, body), actorOf(doctorId)));
  }

  @Get(r.getTopic.path)
  async getTopic(@Param() params: unknown) {
    return r.getTopic.response.parse(await this.publishing.detail(parseParams(r.getTopic.params, params).slug));
  }

  @Get(r.getDraft.path)
  async getDraft(@Param() params: unknown) {
    return r.getDraft.response.parse(await this.drafts.getDraft(parseParams(r.getDraft.params, params).slug));
  }

  @Put(r.replaceDraft.path)
  async replaceDraft(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.replaceDraft.params, params);
    return r.replaceDraft.response.parse(await this.drafts.replaceDraft(p.slug, parseBody(r.replaceDraft.body, body), actorOf(doctorId)));
  }

  @Delete(r.discardDraft.path)
  async discardDraft(@CurrentDoctor() doctorId: string, @Param() params: unknown) {
    return r.discardDraft.response.parse(await this.drafts.discardDraft(parseParams(r.discardDraft.params, params).slug, actorOf(doctorId)));
  }

  @Post(r.publish.path)
  @HttpCode(200)
  async publish(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.publish.params, params);
    return r.publish.response.parse(await this.publishing.publish(p.slug, parseBody(r.publish.body, body), actorOf(doctorId)));
  }

  @Post(r.withdraw.path)
  @HttpCode(200)
  async withdraw(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.withdraw.params, params);
    return r.withdraw.response.parse(await this.publishing.withdraw(p.slug, parseBody(r.withdraw.body, body).reason, actorOf(doctorId)));
  }
}
