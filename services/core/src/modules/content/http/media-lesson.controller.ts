import { Controller, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { ActiveLessonService } from '../service/active-lesson.service';

const r = routes.media;

/**
 * Signed-in doctors: open a run of an active lesson in a live note (ADR-0008 §6). Reached only through a note that pins
 * it, as videos are. The run's files are served by ActiveFilesController under the run link.
 */
@Controller()
@UseGuards(AuthGuard)
export class MediaLessonController {
  constructor(@Inject(ActiveLessonService) private readonly lessons: ActiveLessonService) {}

  @Post(r.runLesson.path)
  @HttpCode(200)
  async run(@CurrentDoctor() doctorId: string, @Param() params: unknown) {
    const p = parseParams(r.runLesson.params, params);
    return r.runLesson.response.parse(await this.lessons.run(p.topic, p.id, doctorId));
  }
}
