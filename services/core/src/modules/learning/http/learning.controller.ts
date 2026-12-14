import { Body, Controller, Get, HttpCode, Inject, Param, Post, Put, UseGuards } from '@nestjs/common';
import { routes, type AttemptResponse, type CompletionResponse, type LessonRunResponse, type ListenPlaceResponse, type PositionResponse, type TopicLearningState, type TopicSummaryResponse } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { LearningService } from '../service/learning.service';
import { ProgressService } from '../service/progress.service';

const r = routes.learning;

/** A signed-in doctor's reading state in a live topic. At the meter's limit, saves and answers past the stop are refused (billing's ReadingAccessService). */
@Controller()
@UseGuards(AuthGuard)
export class LearningController {
  constructor(
    @Inject(LearningService) private readonly learning: LearningService,
    @Inject(ProgressService) private readonly progress: ProgressService,
  ) {}

  @Get(r.topicState.path)
  async state(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<TopicLearningState> {
    return r.topicState.response.parse(await this.learning.state(doctorId, parseParams(r.topicState.params, params).slug));
  }

  @Put(r.putLessonRun.path)
  async lessonRun(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<LessonRunResponse> {
    const { slug, blockId } = parseParams(r.putLessonRun.params, params);
    return r.putLessonRun.response.parse(await this.learning.saveLessonRun(doctorId, slug, blockId, parseBody(r.putLessonRun.body, body)));
  }

  @Put(r.putPosition.path)
  async position(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<PositionResponse> {
    const { slug } = parseParams(r.putPosition.params, params);
    return r.putPosition.response.parse(await this.learning.savePosition(doctorId, slug, parseBody(r.putPosition.body, body)));
  }

  @Put(r.putListenPlace.path)
  async listenPlace(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<ListenPlaceResponse> {
    const { slug } = parseParams(r.putListenPlace.params, params);
    return r.putListenPlace.response.parse(await this.learning.saveListenPlace(doctorId, slug, parseBody(r.putListenPlace.body, body)));
  }

  @Post(r.postAttempt.path)
  @HttpCode(200)
  async attempt(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<AttemptResponse> {
    const { slug } = parseParams(r.postAttempt.params, params);
    return r.postAttempt.response.parse(await this.learning.answer(doctorId, slug, parseBody(r.postAttempt.body, body)));
  }

  @Get(r.topicSummary.path)
  async summary(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<TopicSummaryResponse> {
    return r.topicSummary.response.parse(await this.progress.summary(doctorId, parseParams(r.topicSummary.params, params).slug));
  }

  @Post(r.completeTopic.path)
  @HttpCode(200)
  async complete(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown): Promise<CompletionResponse> {
    const { slug } = parseParams(r.completeTopic.params, params);
    return r.completeTopic.response.parse(await this.progress.complete(doctorId, slug, parseBody(r.completeTopic.body, body ?? {})));
  }
}
