import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { routes, type PathPlanResponse } from '@skillrx/contracts';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { PathPlanService } from '../service/path-plan.service';

const r = routes.path;

/** The signed-in doctor's whole plan by week (R1-37): read by Plan with Rx, and by installed apps with the Path tab. */
@Controller()
@UseGuards(AuthGuard)
export class PathPlanController {
  constructor(@Inject(PathPlanService) private readonly plans: PathPlanService) {}

  @Get(r.plan.path)
  async plan(@CurrentDoctor() doctorId: string): Promise<PathPlanResponse> {
    return r.plan.response.parse(await this.plans.plan(doctorId));
  }
}
