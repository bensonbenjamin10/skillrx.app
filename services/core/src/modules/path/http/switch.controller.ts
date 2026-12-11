import { Body, Controller, Get, HttpCode, Inject, Post, UseGuards } from '@nestjs/common';
import { routes, type GoalHistoryResponse, type SwitchPreviewResponse } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { SwitchService } from '../service/switch.service';

const r = routes.path;

/** Spine step 14: what a switch of stage or goal would do (nothing saved), and the switches made. */
@Controller()
@UseGuards(AuthGuard)
export class SwitchController {
  constructor(@Inject(SwitchService) private readonly switches: SwitchService) {}

  @Post(r.previewSwitch.path)
  @HttpCode(200)
  async preview(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<SwitchPreviewResponse> {
    return r.previewSwitch.response.parse(await this.switches.preview(doctorId, parseBody(r.previewSwitch.body, body)));
  }

  @Get(r.goalHistory.path)
  async history(@CurrentDoctor() doctorId: string): Promise<GoalHistoryResponse> {
    return r.goalHistory.response.parse(await this.switches.history(doctorId));
  }
}
