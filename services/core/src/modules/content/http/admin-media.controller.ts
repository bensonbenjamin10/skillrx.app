import { Body, Controller, Get, HttpCode, Inject, Param, Post, Put, UseGuards } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AdminGuard, CurrentDoctor } from '../../identity';
import { MediaService } from '../service/media.service';
import { VideoService } from '../service/video.service';
import { ActiveLessonService } from '../service/active-lesson.service';
import { actorOf } from './actor';

const r = routes.media;

/** Admin: the media library (ADR-0008 §4). Imports pictures, videos and active lessons; lists and shows entries; says which pinned files are held. */
@Controller()
@UseGuards(AdminGuard)
export class AdminMediaController {
  constructor(
    @Inject(MediaService) private readonly media: MediaService,
    @Inject(VideoService) private readonly videos: VideoService,
    @Inject(ActiveLessonService) private readonly lessons: ActiveLessonService,
  ) {}

  @Put(r.importImage.path)
  async importImage(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.importImage.params, params);
    return r.importImage.response.parse(await this.media.importImage(p.id, parseBody(r.importImage.body, body), actorOf(doctorId)));
  }

  @Put(r.importVideo.path)
  async importVideo(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.importVideo.params, params);
    return r.importVideo.response.parse(await this.videos.importVideo(p.id, parseBody(r.importVideo.body, body), actorOf(doctorId)));
  }

  @Put(r.importLesson.path)
  async importLesson(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.importLesson.params, params);
    return r.importLesson.response.parse(await this.lessons.importLesson(p.id, parseBody(r.importLesson.body, body), actorOf(doctorId)));
  }

  @Get(r.list.path)
  async list() {
    return r.list.response.parse({ media: await this.media.list() });
  }

  @Post(r.held.path)
  @HttpCode(200)
  async held(@Body() body: unknown) {
    const { sha256 } = parseBody(r.held.body, body);
    const [held, videos] = await Promise.all([this.media.heldPictures(sha256), this.media.heldVideos(sha256)]);
    return r.held.response.parse({ held, videos });
  }

  @Get(r.get.path)
  async get(@Param() params: unknown) {
    return r.get.response.parse(await this.media.get(parseParams(r.get.params, params).id));
  }
}
