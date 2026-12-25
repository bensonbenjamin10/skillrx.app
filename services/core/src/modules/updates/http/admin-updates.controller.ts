import { Body, Controller, Get, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AdminGuard, CurrentDoctor } from '../../identity';
import { UpdatesEngineService } from '../service/engine.service';
import { UpdatesReviewService } from '../service/review.service';

const r = routes.updatesAdmin;

/** Admin: check, publish, send back and withdraw updates, answer doctors' questions, run the engine (ADR-0038 §4). */
@Controller()
@UseGuards(AdminGuard)
export class AdminUpdatesController {
  constructor(
    @Inject(UpdatesReviewService) private readonly review: UpdatesReviewService,
    @Inject(UpdatesEngineService) private readonly engine: UpdatesEngineService,
  ) {}

  @Get(r.list.path)
  async list() {
    return r.list.response.parse(await this.review.list());
  }

  @Get(r.detail.path)
  async detail(@Param() params: unknown) {
    return r.detail.response.parse(await this.review.detail(parseParams(r.detail.params, params).id));
  }

  @Post(r.draft.path)
  @HttpCode(200)
  async draft(@CurrentDoctor() adminId: string, @Body() body: unknown) {
    return r.draft.response.parse(await this.review.draft(parseBody(r.draft.body, body), adminId));
  }

  @Post(r.discard.path)
  @HttpCode(200)
  async discard(@CurrentDoctor() adminId: string, @Param() params: unknown, @Body() body: unknown) {
    return r.discard.response.parse(await this.review.discard(parseParams(r.discard.params, params).id, parseBody(r.discard.body, body).hash, adminId));
  }

  @Post(r.publish.path)
  @HttpCode(200)
  async publish(@CurrentDoctor() adminId: string, @Param() params: unknown, @Body() body: unknown) {
    return r.publish.response.parse(await this.review.publish(parseParams(r.publish.params, params).id, parseBody(r.publish.body, body), adminId));
  }

  @Post(r.sendBack.path)
  @HttpCode(200)
  async sendBack(@CurrentDoctor() adminId: string, @Param() params: unknown, @Body() body: unknown) {
    const b = parseBody(r.sendBack.body, body);
    return r.sendBack.response.parse(await this.review.sendBack(parseParams(r.sendBack.params, params).id, b.hash, b.reason, adminId));
  }

  @Post(r.withdraw.path)
  @HttpCode(200)
  async withdraw(@CurrentDoctor() adminId: string, @Param() params: unknown, @Body() body: unknown) {
    return r.withdraw.response.parse(await this.review.withdraw(parseParams(r.withdraw.params, params).id, parseBody(r.withdraw.body, body).reason, adminId));
  }

  @Get(r.questions.path)
  async questions() {
    return r.questions.response.parse(await this.review.questions());
  }

  @Post(r.answer.path)
  @HttpCode(200)
  async answer(@CurrentDoctor() adminId: string, @Param() params: unknown, @Body() body: unknown) {
    return r.answer.response.parse(await this.review.answer(parseParams(r.answer.params, params).id, parseBody(r.answer.body, body).words, adminId));
  }

  @Post(r.run.path)
  @HttpCode(200)
  async run(@Body() body: unknown) {
    return r.run.response.parse(await this.engine.start(parseBody(r.run.body, body).specialtyId));
  }
}
