import { Body, Controller, Get, HttpCode, Inject, Param, Post, Put, UseGuards } from '@nestjs/common';
import { routes, type AttemptResponse, type PositionResponse, type TopicLearningState } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { LearningService } from '../service/learning.service';

const r = routes.learning;

/** A signed-in doctor's reading state in a live topic. Access by plan is the meter's job (R1-08). */
@Controller()
@UseGuards(AuthGuard)
export class LearningController {
  constructor(@Inject(LearningService) private readonly learning: LearningService) {}

  @Get(r.topicState.path)
  async state(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<TopicLearningState> {
    return r.topicState.response.parse(await this.learning.state(doctorId, parseParams(r.topicState.params, params).slug));
  }

  @Put(r.putPosition.path)
  async position(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<PositionResponse> {
    const { slug } = parseParams(r.putPosition.params, params);
    return r.putPosition.response.parse(await this.learning.savePosition(doctorId, slug, parseBody(r.putPosition.body, body)));
  }

  @Post(r.postAttempt.path)
  @HttpCode(200)
  async attempt(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<AttemptResponse> {
    const { slug } = parseParams(r.postAttempt.params, params);
    return r.postAttempt.response.parse(await this.learning.answer(doctorId, slug, parseBody(r.postAttempt.body, body)));
  }
}
