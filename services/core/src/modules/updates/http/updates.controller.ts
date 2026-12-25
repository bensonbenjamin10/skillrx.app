import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Post, Put, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { UpdatesAskingService } from '../service/asking.service';
import { UpdatesQuestionsService } from '../service/questions.service';
import { UpdatesReadingService } from '../service/reading.service';

const r = routes.updates;

/** A doctor's updates (ADR-0038): the list, one update, save, ask Rx, ask a reviewing doctor. */
@Controller()
@UseGuards(AuthGuard)
export class UpdatesController {
  constructor(
    @Inject(UpdatesReadingService) private readonly reading: UpdatesReadingService,
    @Inject(UpdatesAskingService) private readonly asking: UpdatesAskingService,
    @Inject(UpdatesQuestionsService) private readonly questions: UpdatesQuestionsService,
  ) {}

  @Get(r.feed.path)
  async feed(@CurrentDoctor() doctorId: string) {
    return r.feed.response.parse(await this.reading.feed(doctorId));
  }

  @Get(r.open.path)
  async open(@CurrentDoctor() doctorId: string, @Param() params: unknown) {
    return r.open.response.parse(await this.reading.open(doctorId, parseParams(r.open.params, params).slug));
  }

  @Put(r.save.path)
  async save(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    return r.save.response.parse(await this.reading.save(doctorId, parseParams(r.save.params, params).slug, parseBody(r.save.body, body).saved));
  }

  @Post(r.ask.path)
  @HttpCode(200)
  async ask(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    return r.ask.response.parse(await this.asking.ask(doctorId, parseParams(r.ask.params, params).slug, parseBody(r.ask.body, body)));
  }

  @Post(r.question.path)
  @HttpCode(200)
  async question(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    return r.question.response.parse(await this.questions.send(doctorId, parseParams(r.question.params, params).slug, parseBody(r.question.body, body)));
  }

  @Delete(r.takeBack.path)
  async takeBack(@CurrentDoctor() doctorId: string, @Param() params: unknown) {
    return r.takeBack.response.parse(await this.questions.takeBack(doctorId, parseParams(r.takeBack.params, params).id));
  }
}
