import { Body, Controller, Get, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes, type CardCountResponse, type CardReportResponse, type CardSuspendResponse, type RecallAnswerResponse, type RecallToday } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AppError } from '../../../platform/errors';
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

  /** The app's route: the channel is always `app` (the WhatsApp adapter calls the service with its own). */
  @Post(r.answer.path)
  @HttpCode(200)
  async answer(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<RecallAnswerResponse> {
    const b = parseBody(r.answer.body, body);
    if (b.channel && b.channel !== 'app') throw new AppError('VALIDATION_FAILED', 'This route records answers given in the app.');
    return r.answer.response.parse(await this.recall.answer(doctorId, { ...b, channel: 'app' }));
  }

  @Get(r.cardCount.path)
  async count(@CurrentDoctor() doctorId: string): Promise<CardCountResponse> {
    return r.cardCount.response.parse(await this.recall.count(doctorId));
  }

  @Post(r.suspendCard.path)
  @HttpCode(200)
  async suspend(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<CardSuspendResponse> {
    return r.suspendCard.response.parse(await this.recall.suspend(doctorId, parseParams(r.suspendCard.params, params).id, true));
  }

  /** "Report this card": something in it looks wrong. Recorded once per card; at most 20 new reports a day. */
  @Post(r.reportCard.path)
  @HttpCode(200)
  async report(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<CardReportResponse> {
    const { id } = parseParams(r.reportCard.params, params);
    const b = parseBody(r.reportCard.body, body ?? {});
    return r.reportCard.response.parse(await this.recall.report(doctorId, id, b.reason ?? null));
  }

  @Post(r.unsuspendCard.path)
  @HttpCode(200)
  async unsuspend(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<CardSuspendResponse> {
    return r.unsuspendCard.response.parse(await this.recall.suspend(doctorId, parseParams(r.unsuspendCard.params, params).id, false));
  }
}
