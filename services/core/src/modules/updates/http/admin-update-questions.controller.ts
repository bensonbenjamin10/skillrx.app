import { Body, Controller, Get, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AdminGuard, CurrentDoctor } from '../../identity';
import { UpdatesQuestionsService } from '../service/questions.service';

const r = routes.updatesAdmin;

/** Admin: doctors' questions about updates that Rx could not answer, or that the doctor sent on (ADR-0039). */
@Controller()
@UseGuards(AdminGuard)
export class AdminUpdateQuestionsController {
  constructor(@Inject(UpdatesQuestionsService) private readonly service: UpdatesQuestionsService) {}

  @Get(r.questions.path)
  async questions() {
    return r.questions.response.parse(await this.service.waiting());
  }

  @Post(r.answer.path)
  @HttpCode(200)
  async answer(@CurrentDoctor() adminId: string, @Param() params: unknown, @Body() body: unknown) {
    return r.answer.response.parse(await this.service.answer(parseParams(r.answer.params, params).id, parseBody(r.answer.body, body).words, adminId));
  }

  @Post(r.close.path)
  @HttpCode(200)
  async close(@CurrentDoctor() adminId: string, @Param() params: unknown) {
    return r.close.response.parse(await this.service.close(parseParams(r.close.params, params).id, adminId));
  }
}
