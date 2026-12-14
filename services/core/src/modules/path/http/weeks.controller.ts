import { Body, Controller, Get, HttpCode, Inject, Post, Put, UseGuards } from '@nestjs/common';
import { routes, type WeeksPreviewResponse, type WeeksResponse, type WeeksSaidResponse, type WeeksWritten } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { WeeksPreviewService } from '../service/weeks-preview.service';
import { WeeksSayService } from '../service/weeks-say.service';
import { WeeksService } from '../service/weeks.service';

const r = routes.path;

/** Your weeks (Plan with Rx, ADR-0018): the doctor's set days and what they asked to read first, the preview of a change, and what they typed read into one. */
@Controller()
@UseGuards(AuthGuard)
export class WeeksController {
  constructor(
    @Inject(WeeksService) private readonly weeks: WeeksService,
    @Inject(WeeksPreviewService) private readonly previews: WeeksPreviewService,
    @Inject(WeeksSayService) private readonly sayer: WeeksSayService,
  ) {}

  @Get(r.weeks.path)
  async get(@CurrentDoctor() doctorId: string): Promise<WeeksResponse> {
    return r.weeks.response.parse(await this.weeks.get(doctorId));
  }

  @Put(r.putWeeks.path)
  async put(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<WeeksWritten> {
    return r.putWeeks.response.parse(await this.weeks.put(doctorId, parseBody(r.putWeeks.body, body)));
  }

  @Post(r.clearWeeks.path)
  @HttpCode(200)
  async clear(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<WeeksWritten> {
    return r.clearWeeks.response.parse(await this.weeks.clear(doctorId, parseBody(r.clearWeeks.body, body)));
  }

  /** What the plan would be with a change, before the doctor applies it. Writes nothing. */
  @Post(r.previewWeeks.path)
  @HttpCode(200)
  async preview(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<WeeksPreviewResponse> {
    return r.previewWeeks.response.parse(await this.previews.preview(doctorId, parseBody(r.previewWeeks.body, body)));
  }

  /** What the doctor typed, read by Rx into a proposal and its preview. Writes nothing to the plan. */
  @Post(r.sayWeeks.path)
  @HttpCode(200)
  async say(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<WeeksSaidResponse> {
    return r.sayWeeks.response.parse(await this.sayer.say(doctorId, parseBody(r.sayWeeks.body, body)));
  }
}
