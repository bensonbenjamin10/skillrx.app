import { Body, Controller, Get, HttpCode, Inject, Post, UseGuards } from '@nestjs/common';
import { routes, type CardCountResponse, type RecallAnswerResponse, type RecallToday } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { RecallService } from '../service/recall.service';

const r = routes.recall;

/** A signed-in doctor's daily recall and cards (R1-07). Free: the meter is never asked. */
@Controller()
@UseGuards(AuthGuard)
export class RecallController {
  constructor(@Inject(RecallService) private readonly recall: RecallService) {}

  @Get(r.today.path)
  async today(@CurrentDoctor() doctorId: string): Promise<RecallToday> {
    return r.today.response.parse(await this.recall.today(doctorId));
  }

  @Post(r.answer.path)
  @HttpCode(200)
  async answer(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<RecallAnswerResponse> {
    return r.answer.response.parse(await this.recall.answer(doctorId, parseBody(r.answer.body, body)));
  }

  @Get(r.cardCount.path)
  async count(@CurrentDoctor() doctorId: string): Promise<CardCountResponse> {
    return r.cardCount.response.parse(await this.recall.count(doctorId));
  }
}
