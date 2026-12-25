import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
import { runWithTrace } from '../../../platform/trace';
import { UpdatesQuestionsService } from './questions.service';

const TICK_MS = 5 * 60_000;

/** Every five minutes: did questions come that no reviewing doctor was told of? Several that came together are one message. */
@Injectable()
export class UpdatesQuestionsScheduler implements OnApplicationBootstrap, OnApplicationShutdown {
  private timer: NodeJS.Timeout | null = null;
  constructor(@Inject(UpdatesQuestionsService) private readonly questions: UpdatesQuestionsService) {}

  onApplicationBootstrap(): void {
    this.timer = setInterval(() => {
      void runWithTrace('updates-questions', () => this.questions.tellReviewers().catch((e: unknown) => log.error('UPDATE_TELL_FAILED', e instanceof Error ? e.name : 'unknown', { to: 'reviewers', pg: pgCode(e) })));
    }, TICK_MS);
    this.timer.unref();
  }

  onApplicationShutdown(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
