import { Body, Controller, Get, HttpCode, Inject, Param, Post, Query, UseGuards } from '@nestjs/common';
import { routes, VideoPosterQuery } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { VideoService } from '../service/video.service';

const r = routes.media;

/**
 * Signed-in doctors: a grant to play a video in a live note (or a range of it), its poster, and our transcript of it. A video is
 * reached only through a note that pins it (ADR-0008 §4: the same access rule as reading the topic).
 */
@Controller()
@UseGuards(AuthGuard)
export class MediaVideoController {
  constructor(@Inject(VideoService) private readonly videos: VideoService) {}

  @Post(r.playVideo.path)
  @HttpCode(200)
  async play(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Body() body: unknown) {
    const p = parseParams(r.playVideo.params, params);
    return r.playVideo.response.parse(await this.videos.play(p.topic, p.id, parseBody(r.playVideo.body, body ?? {}), doctorId));
  }

  @Get(r.videoPoster.path)
  async poster(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Query() query: unknown) {
    const p = parseParams(r.videoPoster.params, params);
    const parts = parseBody(VideoPosterQuery, query ?? {}).parts === '1';
    return r.videoPoster.response.parse(await this.videos.poster(p.topic, p.id, doctorId, new Date(), parts));
  }

  @Get(r.transcript.path)
  async transcript(@Param() params: unknown) {
    const p = parseParams(r.transcript.params, params);
    return r.transcript.response.parse(await this.videos.transcript(p.topic, p.id));
  }
}
