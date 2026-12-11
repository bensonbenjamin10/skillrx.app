import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { routes, type TodayResponse } from '@skillrx/contracts';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { TodayService } from '../service/today.service';

const r = routes.path;

/** Spine step 10: the signed-in doctor's session for today, as the planner decides it. */
@Controller()
@UseGuards(AuthGuard)
export class TodayController {
  constructor(@Inject(TodayService) private readonly todays: TodayService) {}

  @Get(r.today.path)
  async today(@CurrentDoctor() doctorId: string): Promise<TodayResponse> {
    return r.today.response.parse(await this.todays.today(doctorId));
  }
}
