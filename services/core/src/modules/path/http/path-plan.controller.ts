import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { routes, type PathPlanResponse, type PlanFinishesResponse } from '@skillrx/contracts';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { PathPlanService } from '../service/path-plan.service';
import { PlanFinishesService } from '../service/plan-finishes.service';

const r = routes.path;

/**
 * The signed-in doctor's whole plan by week (R1-37): read by Plan with Rx, and by installed apps with the Path tab; and
 * where free reading and longer days would end it, for the Plans page (R1-301).
 */
@Controller()
@UseGuards(AuthGuard)
export class PathPlanController {
  constructor(
    @Inject(PathPlanService) private readonly plans: PathPlanService,
    @Inject(PlanFinishesService) private readonly ends: PlanFinishesService,
  ) {}

  @Get(r.plan.path)
  async plan(@CurrentDoctor() doctorId: string): Promise<PathPlanResponse> {
    return r.plan.response.parse(await this.plans.plan(doctorId));
  }

  @Get(r.planFinishes.path)
  async finishes(@CurrentDoctor() doctorId: string): Promise<PlanFinishesResponse> {
    return r.planFinishes.response.parse({ finishes: await this.ends.finishes(doctorId) });
  }
}
